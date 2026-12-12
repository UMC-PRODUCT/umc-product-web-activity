import { useQuery } from '@tanstack/react-query';
import { useBlocker } from '@tanstack/react-router';
import { Button, Dialog, PageHeader, StepNavigation } from '@umc-product/react';
import { useEffect, useRef, useState } from 'react';

import { myInfoQueryOptions, useProjectRegisterAccess, useSessionStore } from '@/entities/session';
import type { ProjectStatus } from '@/features/project-management';
import {
  BasicInfoStep,
  createInitialDraft,
  createServerProjectState,
  hasDraftContent,
  isBasicInfoComplete,
  isQuestionsComplete,
  isRecruitComplete,
  type PePlatform,
  type ProjectDraft,
  QuestionStep,
  RecruitInfoStep,
  useEditProject,
  useMyDraftProject,
  usePmCandidates,
  useSaveProject,
} from '@/features/project-register';
import { ApiError } from '@/shared/api/client';
import { toId } from '@/shared/api/toId';
import { trackEvent } from '@/shared/lib/analytics';
import { formatPersonName } from '@/shared/lib/formatPersonName';
import { formatSchoolName } from '@/shared/lib/formatSchoolName';
import { useAppToast } from '@/widgets/toast';

const BREADCRUMBS = [
  { label: '데모데이 매칭', href: '/demo-day' },
  { label: '프로젝트 설정', href: '/demo-day/project-settings/notice' },
  { label: '프로젝트 관리', href: '/demo-day/project-settings/projects' },
  { label: '프로젝트 등록' },
];

const STEPS = ['기본 정보', '모집 정보', '지원 문항'];

// 피그마 토스트 케이스 모음
const TOAST_MESSAGE = {
  incomplete: '모든 항목을 입력해 주세요',
  sectionIncomplete: '사용 중인 섹션의 항목을 모두 입력하세요',
  draftSaved: '프로젝트가 임시 저장됐어요',
  registered: '프로젝트가 등록되었어요',
  thumbnailRejected: 'JPG, PNG 형식의 10MB 이하 파일만 올릴 수 있어요',
  logoRejected: 'PNG, SVG 형식의 5MB 이하 파일만 올릴 수 있어요',
  failed: '저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
};

const PE_PLATFORM_LABEL: Record<PePlatform, string> = { WEB: 'Web', MOBILE: 'Mobile' };

const getMissingField = (draft: ProjectDraft, isAdmin: boolean) => {
  if (draft.thumbnail === null && draft.thumbnailUrl === '') return 'banner';
  if (draft.logo === null && draft.logoUrl === '') return 'profile';
  if (draft.name.trim() === '') return 'name';
  if (draft.description.trim() === '') return 'description';
  if (draft.planUrl.trim() === '') return 'plan_url';
  if (isAdmin && draft.pmIds.some((id) => id === '')) return 'pm';
  if (isAdmin && !isRecruitComplete(draft.recruit)) return 'recruit';
  return 'questions';
};

type ProjectRegisterPageProps = {
  onComplete: () => void;
  projectId?: number; // 수정 모드: 기존 프로젝트 ID
  initialChapterId?: number | null;
  status?: ProjectStatus; // 수정 모드: 프로젝트 상태. 아직 승인 전이면 등록(승인 요청)까지 이어서 함
};

// 피그마 프로젝트 등록: 1 기본 정보 → 2 모집 정보 → 3 지원 문항
// 운영진(마스터 · 지부장)은 PM을 골라 등록하고 모집 정보도 입력, PM은 본인 정보가 채워진 채 모집 정보를 조회만 함
// 단계 번호: 1 기본 정보 · 2 모집 정보 · 3 지원 문항
const RECRUIT_STEP = 2;

const ProjectRegisterPage = ({
  onComplete,
  projectId,
  initialChapterId,
  status,
}: ProjectRegisterPageProps) => {
  const toast = useAppToast();
  const access = useProjectRegisterAccess();
  const { role, gisuId, serverChapterId } = useSessionStore((state) => state.session);
  const { data: myInfo } = useQuery(myInfoQueryOptions);
  const { hasDraft, isPending: isDraftPending, loadDraft } = useMyDraftProject(gisuId);
  const { mutateAsync: saveProject } = useSaveProject();
  const isEditMode = projectId !== undefined;
  // 임시 저장 상태로 연 프로젝트는 등록(제출)까지 이어서 함. 운영진이 연 승인 대기 프로젝트는 최종 승인까지 이어서 함
  const { editData, isPending: isEditLoading } = useEditProject(isEditMode ? projectId : null);

  const isAdmin = access === 'ADMIN';
  // 지부장은 본인 지부 PM만 고를 수 있음
  const { data: pmCandidates = [] } = usePmCandidates({
    gisuId,
    chapterId: role === 'CHAPTER_ADMIN' ? serverChapterId : (initialChapterId ?? null),
    enabled: isAdmin,
    // 마스터는 챌린저 기록이 없을 수 있어 회원 검색이 막힘
    useChallengerSearch: role === 'SUPER_ADMIN',
  });
  const myPmLabel = `${formatPersonName(myInfo)} · ${formatSchoolName(myInfo?.schoolName)}`;

  // 서버에 이미 반영된 내용. 저장이 중간에 실패해도 이어서 저장하도록 화면이 들고 있음
  const serverState = useRef(createServerProjectState());

  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<ProjectDraft>(createInitialDraft);
  const [dirty, setDirty] = useState(false);
  const [draftSaving, setDraftSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resumeAnswered, setResumeAnswered] = useState(false);

  const editInitialized = useRef(false);
  const formStartTracked = useRef(false);

  const trackFormStart = (isResume: boolean) => {
    if (formStartTracked.current) return;
    formStartTracked.current = true;
    trackEvent('project_form_start', { is_resume: isResume });
  };

  useEffect(() => {
    if (isEditMode) {
      if (status === 'DRAFT') trackFormStart(true);
      return;
    }
    if (!isDraftPending && !hasDraft) trackFormStart(false);
  });

  // 수정 모드: 기존 프로젝트 데이터 로드 후 draft · serverState 초기화 (최초 1회)
  useEffect(() => {
    if (!editData || editInitialized.current) return;
    editInitialized.current = true;
    serverState.current = {
      ...createServerProjectState(),
      projectId: editData.projectId,
      mainPmId: editData.mainPmId,
      coPmId: editData.coPmId,
      formSections: editData.formSections,
    };
    setDraft(editData.draft);
  }, [editData]);

  const updateDraft = (patch: Partial<ProjectDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  // 저장하지 않고 다른 페이지로 가면 확인 (새로고침 · 탭 닫기는 브라우저 기본 확인)
  const needsLeaveConfirm = dirty && hasDraftContent(draft);
  const blocker = useBlocker({
    shouldBlockFn: () => needsLeaveConfirm,
    enableBeforeUnload: needsLeaveConfirm,
    withResolver: true,
  });

  const basicComplete = isBasicInfoComplete(draft, isAdmin);
  // PM은 모집 정보를 입력하지 않으므로 운영진만 확인
  const recruitComplete = !isAdmin || isRecruitComplete(draft.recruit);

  const save = async (submit: boolean, publish = false, fromSubmit = false) => {
    try {
      await saveProject({
        gisuId,
        isAdmin,
        draft,
        server: serverState.current,
        submit,
        publish,
      });
      setDirty(false);
      if (isAdmin && isRecruitComplete(draft.recruit)) {
        trackEvent('to_assign_save', { path: 'project_detail' });
      }
      // 저장하면 서버에 내 초안이 생겨 초안 조회가 다시 잡히는데, 이건 "이어 쓰기" 질문 대상이 아님 (이미 작성 중인 화면)
      setResumeAnswered(true);
      return true;
    } catch (error) {
      const reason = error instanceof ApiError ? error.code : 'unknown';
      if (publish) trackEvent('project_approve_error', { reason });
      else if (fromSubmit) trackEvent('project_form_error', { field: 'server', reason });
      toast.show(error instanceof ApiError ? error.message : TOAST_MESSAGE.failed, {
        color: 'error',
      });
      return false;
    }
  };

  const persistDraft = async (onSaved?: () => void) => {
    setDraftSaving(true);
    const saved = await save(false);
    setDraftSaving(false);
    if (!saved) return;
    trackEvent('project_draft_save');
    toast.show(TOAST_MESSAGE.draftSaved);
    onSaved?.();
  };

  const handleResume = async () => {
    setResumeAnswered(true);
    trackFormStart(true);
    try {
      const loaded = await loadDraft();
      if (!loaded) return;
      const [mainPmId, coPmId] = loaded.draft.pmIds.map(toId);
      serverState.current = {
        ...createServerProjectState(),
        projectId: loaded.projectId,
        mainPmId: mainPmId ?? null,
        coPmId: coPmId ?? null,
        formSections: loaded.formSections,
      };
      setDraft(loaded.draft);
      setDirty(false);
    } catch (error) {
      toast.show(error instanceof ApiError ? error.message : TOAST_MESSAGE.failed, {
        color: 'error',
      });
    }
  };

  const handleNext = () => {
    if (step === 1 && !basicComplete) {
      toast.show(TOAST_MESSAGE.incomplete, { color: 'error' });
      return;
    }
    if (step === 2 && !recruitComplete) {
      toast.show(TOAST_MESSAGE.incomplete, { color: 'error' });
      return;
    }
    // PM은 모집 정보를 입력하지 않으므로 기본 정보 다음에 바로 지원 문항으로 감
    setStep((prev) => (prev === 1 && !isAdmin ? RECRUIT_STEP + 1 : prev + 1));
  };

  const handlePrev = () =>
    setStep((prev) => (prev === RECRUIT_STEP + 1 && !isAdmin ? 1 : prev - 1));

  const handleSubmit = async () => {
    const isApproving = isEditMode && isAdmin && status === 'PENDING';
    const trackFormError = (field: string) =>
      isApproving
        ? trackEvent('project_approve_error', { reason: `required:${field}` })
        : trackEvent('project_form_error', { field, reason: 'required' });
    if (!basicComplete || !recruitComplete) {
      trackFormError(getMissingField(draft, isAdmin));
      toast.show(TOAST_MESSAGE.incomplete, { color: 'error' });
      return;
    }
    if (!isQuestionsComplete(draft)) {
      trackFormError('questions');
      toast.show(TOAST_MESSAGE.sectionIncomplete, { color: 'error' });
      return;
    }
    setSubmitting(true);
    // 수정 모드: 이미 제출된 프로젝트는 업데이트만 (재제출 금지). 임시 저장 상태로 연 프로젝트만 제출하고, 승인 대기 프로젝트는 운영진만 승인
    const shouldSubmit = !isEditMode || status === 'DRAFT';
    const shouldPublish = isEditMode && isAdmin && status === 'PENDING';
    const submitted = await save(shouldSubmit, shouldPublish, true);
    setSubmitting(false);
    if (!submitted) return;
    if (shouldSubmit) trackEvent('project_form_submit');
    toast.show(
      shouldSubmit || shouldPublish ? TOAST_MESSAGE.registered : '프로젝트가 수정되었어요',
    );
    window.setTimeout(onComplete, 0);
  };

  const busy = draftSaving || submitting || isEditLoading;

  return (
    // 피그마 1440: 사이드바 오른쪽 좌우 32px 안쪽 1160px. 1440 이상에서는 폭 제한을 풀어 화면에 맞춰 늘어남
    <main className="flex min-w-[1222px] flex-col items-start gap-8 px-8 pt-12 pb-20">
      <PageHeader
        className="w-full max-w-[1158px] wide:max-w-none"
        breadcrumbs={BREADCRUMBS}
        title={isEditMode ? '프로젝트 수정' : '프로젝트 등록'}
        description="내 프로젝트에 대한 정보를 등록하고 모집 폼을 작성해요."
      />
      <div className="flex w-full max-w-[1158px] flex-col gap-8 wide:max-w-none">
        {/* 기본 정보 · 모집 정보 · 지원 문항 탭을 눌러 바로 이동할 수 있음 */}
        <div
          onClick={(event) => {
            const item = (event.target as HTMLElement).closest('li');
            if (!item || busy) return;
            const target = Array.from(item.parentElement?.children ?? []).indexOf(item) + 1;
            // 모든 탭으로 바로 이동 가능 (제출 시 필수 항목은 다시 검증함)
            setStep(target);
          }}
        >
          <StepNavigation
            className="step-navigation-neutral"
            steps={STEPS.map((label) => (
              <button key={label} type="button" className="cursor-pointer text-left">
                {label}
              </button>
            ))}
            currentStep={step}
            aria-label="프로젝트 등록 단계"
          />
        </div>
        <div className="flex flex-col gap-8 rounded-xl border border-teal-grey-100 bg-white px-[29px] py-[33px] shadow-drop-neutral-3">
          {step === 1 && (
            <BasicInfoStep
              draft={draft}
              onChange={updateDraft}
              pmCandidates={isAdmin ? pmCandidates : null}
              myPmLabel={myPmLabel}
              onThumbnailReject={({ reason }) => {
                trackEvent('image_upload_failed', { reason });
                toast.show(TOAST_MESSAGE.thumbnailRejected, { color: 'error' });
              }}
              onLogoReject={({ reason }) => {
                trackEvent('image_upload_failed', { reason });
                toast.show(TOAST_MESSAGE.logoRejected, { color: 'error' });
              }}
            />
          )}
          {step === 2 && (
            <RecruitInfoStep
              recruit={draft.recruit}
              onChange={(recruit) => updateDraft({ recruit })}
              editable={isAdmin}
            />
          )}
          {step === 3 && (
            <QuestionStep
              draft={draft}
              onChange={updateDraft}
              onQuestionDeleted={(undo) =>
                toast.show('질문을 삭제했어요', {
                  color: 'neutral',
                  action: { label: '되돌리기', onClick: undo },
                })
              }
              pePlatformLabel={
                draft.recruit.pePlatform
                  ? PE_PLATFORM_LABEL[draft.recruit.pePlatform]
                  : 'Web/Mobile'
              }
            />
          )}

          <div className="flex items-center justify-between">
            {/* 피그마 버튼 플로우: 처음 비활성 → 입력하면 활성 → 누르면 로딩 → 저장 완료(비활성) */}
            <Button
              variant="weak"
              color="neutral"
              disabled={!dirty || !hasDraftContent(draft) || submitting}
              isLoading={draftSaving}
              onClick={() => void persistDraft()}
            >
              임시 저장
            </Button>
            <div className="flex items-center gap-4">
              {step > 1 && (
                <Button variant="weak" color="neutral" disabled={busy} onClick={handlePrev}>
                  이전
                </Button>
              )}
              {step < STEPS.length ? (
                <Button disabled={busy} onClick={handleNext}>
                  다음
                </Button>
              ) : (
                <Button
                  isLoading={submitting}
                  disabled={draftSaving}
                  onClick={() => void handleSubmit()}
                >
                  프로젝트 등록하기
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 수정 모드가 아닐 때만: 임시 저장된 프로젝트가 있으면 처음 들어올 때 이어서 쓸지 물어봄 */}
      <Dialog
        className="dialog-flat"
        open={!isEditMode && hasDraft && !resumeAnswered}
        onOpenChange={(open) => !open && setResumeAnswered(true)}
        title="임시 저장된 프로젝트를 이어서 작성할까요?"
        description="이미 작성 중이던 프로젝트가 있어요."
        cancelLabel="새로 만들기"
        onCancel={() => {
          setResumeAnswered(true);
          trackFormStart(false);
        }}
        confirmLabel="이어서 작성하기"
        onConfirm={() => void handleResume()}
      />
      {/* 피그마: 작성 중에 나가려고 하면 저장 여부를 물어봄 */}
      <Dialog
        className="dialog-flat"
        open={blocker.status === 'blocked'}
        onOpenChange={(open) => !open && blocker.reset?.()}
        title="작성 중인 프로젝트를 저장할까요?"
        description="내용을 저장하면 나중에 이어서 작성할 수 있어요."
        cancelLabel="저장 안함"
        onCancel={() => blocker.proceed?.()}
        confirmLabel="저장 후 나가기"
        onConfirm={() => void persistDraft(() => blocker.proceed?.())}
      />
    </main>
  );
};

export default ProjectRegisterPage;

import { Link } from '@tanstack/react-router';
import {
  FormHeader,
  FormSheet,
  ImageThumbnail,
  OptionButtonGroup,
  type PartTagPart,
  Tooltip,
} from '@umc-product/react';
import { useEffect } from 'react';

import {
  type Applicant,
  APPLICANT_STATUS_TAG,
  APPLICANT_STATUSES,
  type ApplicantStatus,
  type ProjectApplicationRow,
} from '@/features/application-list';
import { useApplicationDetail, useProjectDetail } from '@/features/applications';
import { trackEvent } from '@/shared/lib/analytics';
import UpmsPanel from '@/shared/ui/UpmsPanel';
import { ApplicationForm } from '@/widgets/application';

import openNewIcon from './assets/open-new.svg';

// 지원서 제목의 파트 이름 (예: Design 파트 지원서)
const PART_LABEL: Record<PartTagPart, string> = {
  pm: 'PM',
  design: 'Design',
  'web-pe': 'Web PE',
  'mobile-pe': 'Mobile PE',
};

const STATUS_OPTIONS = APPLICANT_STATUSES.map((status) => ({
  value: status,
  label: APPLICANT_STATUS_TAG[status].label,
}));

type ApplicantApplicationModalProps = {
  project: Pick<
    ProjectApplicationRow,
    'projectId' | 'projectName' | 'challengerName' | 'schoolName'
  >;
  chapterId?: number | null;
  applicant: Applicant | null; // null이면 닫힘
  chapterName: string; // 소속 지부
  onClose: () => void;
  // 배정 상태 변경. 없거나 canChangeStatus가 false면 조회만 (선택 버튼 비활성)
  onStatusChange?: (applicant: Applicant, status: ApplicantStatus) => void;
  canChangeStatus?: boolean; // 서버 권한 + 이 지원자 차수의 결정 기간
  onClosedStatusClick?: () => void;
  isUpdatingStatus?: boolean; // 변경 요청 중 (중복 클릭 방지)
};

// 지원자 이름을 누르면 뜨는 지원서 (어드민: 프로젝트 상세에서, PM: 지원자 목록에서)
// 배정 상태 선택 + 프로젝트 라벨 + 제출한 지원서 (문항은 챌린저가 보는 지원서와 같은 컴포넌트)
const ApplicantApplicationModal = ({
  project,
  applicant,
  chapterId,
  chapterName,
  onClose,
  onStatusChange,
  canChangeStatus = false,
  onClosedStatusClick,
  isUpdatingStatus = false,
}: ApplicantApplicationModalProps) => {
  // 모달을 열 때만 지원서 · 프로젝트 로고를 불러옴
  // 서버 규칙: PM도 지원서 내용은 지원 마감 후부터 볼 수 있음 (그 전엔 403)
  const application = useApplicationDetail(
    applicant && { projectId: project.projectId, applicationId: applicant.applicationId },
  );
  const { data: projectDetail } = useProjectDetail(applicant && project.projectId);
  const openedApplicantId = applicant?.applicantId ?? null;
  useEffect(() => {
    if (openedApplicantId !== null) trackEvent('application_open');
  }, [openedApplicantId]);

  const statusButtons = applicant && (
    <OptionButtonGroup
      aria-label="배정 상태"
      size="xs"
      options={STATUS_OPTIONS}
      value={applicant.status}
      disabled={!onStatusChange || !canChangeStatus || isUpdatingStatus}
      onValueChange={(status) => onStatusChange?.(applicant, status)}
    />
  );

  return (
    <UpmsPanel
      open={applicant !== null}
      onOpenChange={(open) => !open && onClose()}
      eyebrow={chapterName}
      title={
        applicant && (
          <>
            <span className="font-bold text-teal-600">{PART_LABEL[applicant.part]}</span> 파트
            지원서
          </>
        )
      }
      titleAction={
        onClosedStatusClick ? (
          <div onClick={onClosedStatusClick} className="[&_*]:pointer-events-none">
            {statusButtons}
          </div>
        ) : (
          statusButtons
        )
      }
      subtitle={applicant && `${applicant.challengerName} · ${applicant.schoolName}`}
      className="h-[790px] w-[1104px]"
    >
      {applicant && (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5">
          {/* 스크롤 영역 안에서 줄지 않도록 shrink-0 */}
          <FormSheet
            className="shrink-0"
            header={
              <FormHeader
                className="[&_.umc-form-header\_\_caption]:pr-3"
                thumbnail={
                  <ImageThumbnail
                    src={projectDetail?.logoUrl ?? null}
                    alt={`${project.projectName} 로고`}
                    size={50}
                  />
                }
                title={project.projectName}
                subtitle={`${project.challengerName} · ${project.schoolName}`}
                caption={
                  <Tooltip
                    side="bottom"
                    size="xs"
                    content={
                      <span className="tooltip-nowrap tooltip-open-new block whitespace-nowrap">
                        여러 지원서를 새 탭으로 열어 동시에 비교할 수 있어요
                      </span>
                    }
                  >
                    <Link
                      to="/demo-day/team-matching/applications"
                      search={{
                        chapterId: chapterId ?? undefined,
                        projectId: project.projectId,
                        applicantId: applicant.applicantId,
                      }}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="umc-button mb-3 w-[126px]"
                      data-variant="fill"
                      data-color="white"
                      data-size="xs"
                      data-trailing-icon=""
                    >
                      <span className="umc-button__label">새 탭에서 열기</span>
                      <span className="umc-button__icon" aria-hidden="true">
                        <img src={openNewIcon} alt="" width={14} height={14} />
                      </span>
                    </Link>
                  </Tooltip>
                }
              />
            }
            // 피그마: 버튼 없이 위 여백(24px)만 있는 액션 줄. null도 줄을 그림
            action={null}
          >
            {/* TODO: 불러오는 중 · 실패 화면이 피그마에 나오면 교체 */}
            {application.isError && (
              <p role="alert" className="text-body-3-medium text-red-500">
                {application.error.message}
              </p>
            )}
            {application.data && <ApplicationForm sections={application.data} readOnly />}
          </FormSheet>
        </div>
      )}
    </UpmsPanel>
  );
};

export default ApplicantApplicationModal;

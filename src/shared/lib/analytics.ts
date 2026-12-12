import {
  type Analytics,
  initializeAnalytics,
  isSupported,
  logEvent,
  setUserId,
  setUserProperties,
} from 'firebase/analytics';
import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export type AnalyticsRound = 1 | 2 | 3 | 4;
export type AnalyticsPhase = 'register' | 'apply' | 'matching' | 'announced' | 'admin_assign';

export type AnalyticsUser = {
  memberId: number;
  role: string;
  part: string;
  chapter: string;
};

export type ApplyBlockReason =
  'not_apply_period' | 'recruit_closed' | 'part_mismatch' | 'already_applied' | 'already_matched';

export type AnalyticsEvents = {
  login_failed: { reason: string };
  project_form_start: { is_resume: boolean };
  project_draft_save: undefined;
  image_upload_failed: { reason: 'size' | 'type' | 'upload' };
  project_form_error: { field: string; reason: string };
  project_form_submit: undefined;
  project_status_view: { status: 'pending' | 'approved' };
  list_filter_use: { filter_type: string };
  project_card_open: { can_apply: boolean; block_reason?: ApplyBlockReason };
  matched_members_click: undefined;
  plan_link_click: undefined;
  questions_view_click: undefined;
  apply_click: undefined;
  apply_disabled_click: { block_reason: ApplyBlockReason };
  apply_form_start: { question_count: number; is_resume: boolean };
  apply_form_error: { question_index: number; reason: 'required' | 'length' };
  apply_exit_popup: { choice: 'leave' | 'continue' };
  apply_submit: undefined;
  apply_cancel: undefined;
  my_application_view: { result_state: 'waiting' | 'passed' | 'failed' | 'none' };
  application_open: undefined;
  judge_blocked: { reason: 'quota_exceeded' | 'not_matching_period' | 'other' };
  matching_status_view: { tab: string };
  error_shown: { screen: string };
  round_setting_error: { reason: string };
  round_setting_save: { is_edit: boolean };
  project_review_open: undefined;
  project_approve_error: { reason: string };
  to_assign_save: { path: 'project_detail' | 'table' };
  to_table_error: { reason: string };
  manual_assign_modal_open: undefined;
  match_cancel: undefined;
  permission_blocked: { screen: string };
};

type EventArgs<K extends keyof AnalyticsEvents> = AnalyticsEvents[K] extends undefined
  ? []
  : [params: AnalyticsEvents[K]];

const isConfigured = Object.values(firebaseConfig).every(Boolean);
const isEnabled = import.meta.env.PROD && isConfigured;

let analytics: Analytics | null = null;
const pending: Array<(instance: Analytics) => void> = [];
let period: { round: AnalyticsRound; phase: AnalyticsPhase } | null = null;

if (isEnabled) {
  void isSupported().then((supported) => {
    if (!supported) {
      pending.length = 0;
      return;
    }
    const instance = initializeAnalytics(initializeApp(firebaseConfig), {
      config: { send_page_view: false },
    });
    analytics = instance;
    pending.splice(0).forEach((run) => run(instance));
  });
}

const run = (task: (instance: Analytics) => void) => {
  if (!isEnabled) return;
  if (analytics) task(analytics);
  else pending.push(task);
};

export const setAnalyticsPeriod = (next: typeof period) => {
  period = next;
};

export const setAnalyticsUser = (user: AnalyticsUser | null) =>
  run((instance) => {
    setUserId(instance, user ? String(user.memberId) : null);
    setUserProperties(instance, {
      role: user?.role ?? null,
      part: user?.part ?? null,
      chapter: user?.chapter ?? null,
    });
  });

export const trackPageView = (path: string, title: string) =>
  run((instance) =>
    logEvent(instance, 'page_view', {
      page_path: path,
      page_title: title,
      page_location: `${window.location.origin}${path}`,
    }),
  );

export const trackEvent = <K extends keyof AnalyticsEvents>(name: K, ...[params]: EventArgs<K>) => {
  const common = period ? { round: period.round, phase: period.phase } : {};
  run((instance) => logEvent(instance, name, { ...common, ...params }));
};

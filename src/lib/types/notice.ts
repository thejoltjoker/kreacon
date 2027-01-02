export const noticeLevels = ['info', 'warning', 'outage'] as const;
export type NoticeLevel = (typeof noticeLevels)[number];

export const noticeScopes = ['submit'] as const;
export type NoticeScope = (typeof noticeScopes)[number];

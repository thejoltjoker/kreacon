export type ResultsViewer = { isAdmin: boolean };

export function resultsVisible(
	event: { resultsPublishedAt: Date | null },
	viewer: ResultsViewer
): boolean {
	return viewer.isAdmin || event.resultsPublishedAt != null;
}

export function canPublishResults(event: { votingCloseAt: Date }, now: Date): boolean {
	return now >= event.votingCloseAt;
}

export function mayForgeClientIp(config: {
	forgeFlag: boolean;
	nodeEnv: string;
	addressHeader: string | undefined;
}): boolean {
	return config.forgeFlag && config.nodeEnv !== 'production' && !config.addressHeader;
}

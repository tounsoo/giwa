import packageJson from "../package.json" with { type: "json" };

export const GIWA_PACKAGE_NAME: string = packageJson.name;
export const GIWA_VERSION: string = packageJson.version;

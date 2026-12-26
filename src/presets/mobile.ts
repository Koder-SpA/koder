/** Shared by the mobile frameworks. */

export type MobilePlatform = 'android' | 'ios'

/** Files that sign an app or belong to one computer, as lines of .gitignore. */
const PRIVATE_FILES: Record<MobilePlatform, string[]> = {
  // Every Android project has the same debug key, and React Native keeps it in Git.
  android: ['*.jks', '*.keystore', '!debug.keystore', 'key.properties', 'keystore.properties', 'local.properties'],
  ios: ['*.p8', '*.p12', '*.mobileprovision'],
}

export const privateFiles = (platforms: MobilePlatform[] = []): string[] => platforms.flatMap((platform) => PRIVATE_FILES[platform])

const words = (name: string): string[] => name.split(/[^a-z0-9]+/).filter(Boolean)

/** `my-app` as `MyApp`, for generators that need the name of a type. */
export function typeName(name: string): string {
  const joined = words(name).map((word) => `${word[0]!.toUpperCase()}${word.slice(1)}`).join('')
  return /^\d/.test(joined) ? `App${joined}` : joined
}

/** `my-app` as `my_app`, for Dart. */
export function snakeName(name: string): string {
  const joined = words(name).join('_')
  return /^\d/.test(joined) ? `app_${joined}` : joined
}

/** A placeholder in the domain reserved for examples. Stores do not accept it, so the team has to choose its own. */
export const applicationId = (name: string): string => `com.example.${typeName(name).toLowerCase()}`

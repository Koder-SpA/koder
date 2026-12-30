/** What koder knows about the brand of a framework or an agent. A new one works without an entry: it appears with its name only. */
export type Brand = {
  url: string
  /**
   * Where assets/logos/<id>-light and <id>-dark come from. Without this line, the README shows only the name.
   * It stays in one line, because SOURCES.md says which line to delete to remove a logo.
   */
  logo?: {
    source: string
    license: string
    /** The official file is a PNG. Pills need an SVG, so only for agents. */
    png?: true
    /** The rules of the brand ask for permission or do not allow this use, and the owner of koder decided to show it. */
    withoutApproval?: true
  }
  /** Size in the grid, for a logo that is much wider than tall. The others are 40 pixels tall. */
  size?: { width: number; height: number }
  /** The page with the rules of the brand, or null when we did not find one. */
  guide: string | null
  /** What those rules mean for this README. */
  notes: string
  /** The logo is a wordmark, so a label next to it would repeat the name. */
  wordmark?: boolean
}

const SIMPLE_ICONS = 'Simple Icons 16.41.0 (CC0-1.0)'

/** Checked in December 2026. SOURCES.md is generated from this list. */
export const BRANDS: Record<string, Brand> = {
  // Frameworks
  nextjs: {
    url: 'https://nextjs.org',
    logo: { source: 'https://k2mkucxia43oc7fa.public.blob.vercel-storage.com/front/press/nextjs-assets.zip', license: 'Trademark of Vercel' },
    guide: 'https://vercel.com/geist/brands',
    notes: 'The symbol alone is allowed where the symbols of several brands appear. Do not modify it or suggest endorsement.',
  },
  nestjs: {
    url: 'https://nestjs.com',
    logo: { source: 'https://nestjs.com/logo.svg', license: 'Trademark of its owner. The same logo is in the MIT repository nestjs/docs.nestjs.com' },
    guide: null,
    notes: 'We found no public rules. Used without changes, only to indicate compatibility.',
  },
  react: {
    url: 'https://react.dev',
    logo: { source: 'https://github.com/reactjs/react.dev/tree/main/public/images/brand', license: 'CC-BY-4.0, the license of react.dev' },
    guide: 'https://www.linuxfoundation.org/legal/trademark-usage',
    notes: 'The logo may link to the home page of the project. Official files for light and dark backgrounds.',
  },
  angular: {
    url: 'https://angular.dev',
    logo: { source: `https://angular.dev/press-kit, through ${SIMPLE_ICONS}`, license: 'CC-BY-4.0' },
    guide: 'https://angular.dev/press-kit',
    notes: 'Black and white are the default versions.',
  },
  nuxt: {
    url: 'https://nuxt.com',
    logo: { source: 'https://nuxt.com/assets/design-kit/icon-green.svg', license: 'Trademark of its owner' },
    guide: 'https://nuxt.com/design-kit',
    notes: 'The mountains can be used alone as an icon or a badge.',
  },
  sveltekit: {
    url: 'https://svelte.dev/docs/kit',
    logo: { source: 'https://github.com/sveltejs/branding/blob/master/svelte-logo.svg', license: 'Trademark of its owner' },
    guide: 'https://github.com/sveltejs/branding',
    notes: 'The logo may indicate compatibility if that is accurate and in good faith.',
  },
  astro: {
    url: 'https://astro.build',
    logo: { source: 'https://astro.build/assets/press/astro-icon-dark.svg and astro-icon-light-gradient.svg', license: 'Trademark of its owner' },
    guide: 'https://astro.build/press/',
    notes: 'The logo may show that a product supports Astro. The logomark is only for very small sizes, but at least 24 pixels tall. Do not change its colors.',
  },
  expo: {
    url: 'https://expo.dev',
    logo: { source: 'https://github.com/expo/logos', license: 'Registered trademark of 650 Industries, Inc.' },
    guide: 'https://expo.dev/brand',
    notes: 'The logo may say that a project integrates with Expo, less prominently than our own. The light version has the color of logo-type-a-light.png.',
  },
  django: {
    url: 'https://www.djangoproject.com',
    logo: { source: 'https://www.djangoproject.com/community/logos/', license: 'Registered trademark of the Django Software Foundation' },
    guide: 'https://www.djangoproject.com/trademarks/',
    notes: 'Section 1 allows it in a list of supported platforms if it links to the Django website. Keep the official colors and add no text to it.',
    wordmark: true,
  },
  fastapi: {
    url: 'https://fastapi.tiangolo.com',
    logo: { source: `https://github.com/fastapi/fastapi, through ${SIMPLE_ICONS}`, license: 'MIT, the license of its repository' },
    guide: null,
    notes: 'We found no public rules. Used only to indicate compatibility.',
  },
  laravel: {
    url: 'https://laravel.com',
    logo: { source: 'https://github.com/laravel/art/tree/master/logo-mark', license: 'Trademark of Laravel' },
    guide: 'https://laravel.com/legal/trademark',
    notes: 'Open source projects for Laravel may use the trademarks without commercial intent. Ask Laravel before any commercial use, or remove the two files.',
  },
  rails: {
    url: 'https://rubyonrails.org',
    logo: { source: SIMPLE_ICONS, license: 'Registered trademark of David Heinemeier Hansson, licensed to The Rails Foundation' },
    guide: 'https://rubyonrails.org/trademarks',
    notes: 'The logo needs no permission to say that a product supports Ruby on Rails.',
  },
  'spring-boot': {
    url: 'https://spring.io/projects/spring-boot',
    logo: { source: 'https://spring.io/img/projects/spring-boot.svg', license: 'Trademark of Broadcom Inc.', withoutApproval: true },
    guide: 'https://spring.io/trademarks',
    notes: 'The logos are reserved for Broadcom. Others may use only the words.',
  },
  go: {
    url: 'https://go.dev',
    logo: { source: 'https://go.dev/images/go-logo-blue.svg', license: 'Trademark of Google', withoutApproval: true },
    wordmark: true,
    guide: 'https://go.dev/brand',
    notes: 'To say that something is compatible, use plain text. The logo needs permission, also next to other logos.',
  },
  'react-native': {
    url: 'https://reactnative.dev',
    logo: { source: 'https://reactnative.dev/img/header_logo.svg', license: 'CC-BY-4.0, the license of its documentation' },
    guide: 'https://www.linuxfoundation.org/legal/trademark-usage',
    notes: 'The logo may link to the home page of the project. The website uses the same file on light and dark backgrounds.',
  },
  flutter: {
    url: 'https://flutter.dev',
    logo: { source: 'https://flutter.dev/brand (icon_flutter.svg)', license: 'Trademark of Google LLC' },
    guide: 'https://docs.flutter.dev/brand',
    notes: 'Flutter and the related logo are trademarks of Google LLC. We are not endorsed by or affiliated with Google LLC. The logo may show support for Flutter if it is not the main element of the page. Do not change it.',
  },
  'ionic-capacitor': {
    url: 'https://ionicframework.com',
    logo: { source: `https://ionicframework.com/press, through ${SIMPLE_ICONS}`, license: 'Trademark of Ionic, an OutSystems company' },
    guide: null,
    notes: 'We found no public rules. In the official blue, only to indicate compatibility.',
  },
  'kotlin-multiplatform': {
    url: 'https://kotlinlang.org/multiplatform/',
    logo: { source: 'https://kotlinlang.org/docs/kotlin-brand-assets.html (Kotlin Multiplatform icon.svg)', license: 'Trademark of the Kotlin Foundation', withoutApproval: true },
    guide: 'https://kotlinfoundation.org/guidelines/',
    notes: 'To indicate compatibility, use the word. The logo needs approval. Do not change it or combine it with others.',
  },
  'dotnet-maui': {
    url: 'https://dotnet.microsoft.com/apps/maui',
    logo: { source: 'https://github.com/dotnet/brand/blob/main/logo/dotnet-logo.svg', license: 'Copyright of the .NET authors' },
    size: { width: 50, height: 50 },
    guide: 'https://github.com/dotnet/brand',
    notes: 'The logo may represent .NET in related content. This is the logo of .NET, because MAUI has none of its own. At least 50 pixels, except in the small label at the top of the README.',
  },
  'swift-ios': {
    url: 'https://developer.apple.com/swiftui/',
    logo: { source: 'https://developer.apple.com/swift/resources/ (Swift_logo_color.svg)', license: 'Trademark of Apple Inc.', withoutApproval: true },
    guide: 'https://developer.apple.com/swift/resources/',
    notes: 'The Swift logo is a trademark of Apple Inc. Its rules allow it in teaching and technical publications, and for members of the Apple Developer Program. They do not mention compatibility. Do not change it.',
  },
  'swift-package': {
    url: 'https://www.swift.org',
    logo: { source: 'https://developer.apple.com/swift/resources/ (Swift_logo_color.svg)', license: 'Trademark of Apple Inc.', withoutApproval: true },
    guide: 'https://developer.apple.com/swift/resources/',
    notes: 'The Swift logo is a trademark of Apple Inc. Its rules allow it in teaching and technical publications, and for members of the Apple Developer Program. They do not mention compatibility. Do not change it.',
  },
  'android-kotlin': {
    url: 'https://developer.android.com',
    logo: { source: 'https://developer.android.com/distribute/marketing-tools/brand-guidelines (android-head_flat.svg)', license: 'CC-BY-3.0. Android is a trademark of Google LLC' },
    guide: 'https://developer.android.com/distribute/marketing-tools/brand-guidelines',
    notes: 'The Android robot is reproduced or modified from work created and shared by Google and used according to terms described in the Creative Commons 3.0 Attribution License.',
  },

  // Agents
  'claude-code': {
    url: 'https://code.claude.com',
    logo: { source: 'https://www.anthropic.com/press-kit (Claude Code logo - Slate.svg and Claude Code logo - Ivory.svg)', license: 'Trademark of Anthropic, PBC', withoutApproval: true },
    size: { width: 124, height: 40 },
    guide: 'https://www.anthropic.com/legal/trademark-guidelines',
    notes: 'Every use needs approval beforehand. No changes, and no hint of endorsement.',
  },
  codex: {
    url: 'https://developers.openai.com/codex',
    logo: { source: 'https://openai.com/brand/ (OAI_Codex_Lockup_Black.svg and OAI_Codex_Lockup_White.svg)', license: 'Trademark of OpenAI', withoutApproval: true },
    guide: 'https://openai.com/brand/',
    notes: 'The logos need permission or a use that the terms authorize, and compatibility of a tool is not one of them. Do not change them or cut the clear space of the file.',
  },
  opencode: {
    url: 'https://opencode.ai',
    logo: { source: 'https://opencode.ai/brand/files/opencode-logo-light.svg and opencode-logo-dark.svg', license: 'Trademark of Anomaly. The repository is MIT' },
    guide: 'https://opencode.ai/brand',
    notes: 'Tools that work with OpenCode can say so. At least 16 by 20 pixels, in its official colors, and linked to opencode.ai.',
  },
  cursor: {
    url: 'https://cursor.com',
    logo: { source: 'https://cursor.com/brand (CUBE_2D_LIGHT.svg and CUBE_2D_DARK.svg)', license: 'Trademark of Anysphere, Inc.' },
    guide: 'https://cursor.com/brand',
    notes: 'The page offers the files to represent Cursor and sets no limits for this use.',
  },
  'github-copilot': {
    url: 'https://github.com/features/copilot',
    guide: 'https://brand.github.com/foundations/logo',
    notes: 'The page explains how GitHub uses its logos and does not mention compatibility, so the owner of koder has to decide first.',
  },
  'gemini-cli': {
    url: 'https://geminicli.com',
    logo: { source: 'https://geminicli.com/icon.png', license: 'Trademark of Google. The repository google-gemini/gemini-cli is Apache-2.0, which does not cover trademarks', png: true, withoutApproval: true },
    guide: 'https://about.google/brand-resource-center/guidance/',
    notes: 'Without a request, Google allows its names in plain text and not its logos.',
  },
  pi: {
    url: 'https://pi.dev',
    logo: { source: 'https://pi.dev, press kit (pi-logo-on-light.svg and pi-logo-on-dark.svg)', license: 'Trademark of Earendil' },
    guide: 'https://pi.dev',
    notes: 'BRAND-GUIDELINES.md in the press kit allows the unmodified logos to identify Pi, with a quarter of their width free around them.',
  },
  'hermes-agent': {
    url: 'https://hermes-agent.nousresearch.com',
    logo: { source: 'https://github.com/NousResearch/hermes-agent/tree/main/assets (icon-master.svg and icon-master-dark.svg)', license: 'Trademark of its owner' },
    guide: null,
    notes: 'We found no public rules. Used only to indicate compatibility.',
  },
  'antigravity-cli': {
    url: 'https://antigravity.google',
    logo: { source: 'https://antigravity.google/assets/brand/logos/antigravity-symbol-full-color.svg', license: 'Trademark of Google', withoutApproval: true },
    guide: 'https://antigravity.google/press/',
    notes: 'The page offers logos to the press, and the general rules of Google ask for permission.',
  },
  'kiro-cli': {
    url: 'https://kiro.dev',
    logo: { source: 'https://kiro.dev/icon.svg', license: 'Trademark of Amazon.com, Inc. or its affiliates', withoutApproval: true },
    guide: 'https://aws.amazon.com/trademark-guidelines/',
    notes: 'AWS accepts fair use of its marks only in plain text.',
  },
  'qwen-code': {
    url: 'https://github.com/QwenLM/qwen-code',
    logo: { source: 'https://github.com/QwenLM/qwen-code/blob/main/packages/desktop/bootstrap/qwen-code-logo.svg', license: 'Trademark of Alibaba. The repository is Apache-2.0, which does not cover trademarks', withoutApproval: true },
    guide: 'https://qwen.ai/termsservice',
    notes: 'The terms forbid showing the marks without written consent.',
  },
  zed: {
    url: 'https://zed.dev',
    logo: { source: 'https://github.com/zed-industries/zed/blob/main/assets/images/zed_logo.svg', license: 'Trademark of Zed Industries, Inc.' },
    guide: 'https://zed.dev/brand',
    notes: 'Only in blue, white or black, and without suggesting endorsement.',
  },
  'mistral-vibe': {
    url: 'https://mistral.ai',
    logo: { source: 'https://mistral.ai/favicon.svg', license: 'Trademark of Mistral AI', withoutApproval: true },
    guide: 'https://mistral.ai/brand/',
    notes: 'The page invites partners and collaborators to use the brand, and koder is neither.',
  },
  'kimi-code-cli': {
    url: 'https://www.kimi.com/code',
    logo: { source: 'https://moonshotai.github.io/Branding-Guide/ (k-only-light.svg and k-only-dark.svg)', license: 'Trademark of Moonshot AI' },
    guide: 'https://moonshotai.github.io/Branding-Guide/',
    notes: 'The guide offers the files for light and dark backgrounds and sets no limits for this use.',
  },
  trae: {
    url: 'https://www.trae.ai',
    logo: { source: 'https://lf16-web-neutral.traecdn.ai/obj/trae-ai-static/trae_website/favicon.png (the icon of www.trae.ai)', license: 'Trademark of its owner', png: true },
    guide: null,
    notes: 'We found no public rules. The website has no larger icon that works on both backgrounds.',
  },
  codebuddy: {
    url: 'https://www.codebuddy.ai',
    logo: { source: 'https://codebuddy-1328495429.cos.accelerate.myqcloud.com/web/ide/logo.svg (the icon of www.codebuddy.ai)', license: 'Trademark of its owner' },
    guide: null,
    notes: 'We found no public rules. Used only to indicate compatibility.',
  },
}

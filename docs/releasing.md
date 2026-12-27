# Releasing

A tag `v*` starts [release.yml](../.github/workflows/release.yml). It runs every check, packs the project, and waits until the owner approves the job `publish`. Then it publishes to npm with a short-lived identity of GitHub Actions. There is no npm token anywhere.

## Before the first release

1. **Launch the repository** with `scripts/launch.sh`. First follow ["Before the launch"](maintainers.md#before-the-launch-remove-personal-addresses-from-the-history). The environment `npm` and its reviewer must exist before any tag: GitHub creates a missing environment by itself, without protection. Provenance also needs a public repository.
2. **Publish the first version by hand.** npm configures a trusted publisher only in a package that exists. Turn on two-factor authentication in the npm account, and publish from a clean `main`:

   ```bash
   npm login
   pnpm install --frozen-lockfile
   npm publish --access public
   npm logout
   ```

   The package is `@koder-spa/koder`, so the account must own the scope `@koder-spa` or belong to that organization of npm. A package with a scope is private by default, and `publishConfig.access` in `package.json` makes it public. [The design decisions](decisions.md#the-npm-package) explain the name.

   That version has no provenance. The first one from GitHub Actions needs a higher number.
3. **Add the trusted publisher** in npmjs.com, in the settings of the package:

   | Field | Value |
   |---|---|
   | Publisher | GitHub Actions |
   | Organization or user | `Koder-SpA` |
   | Repository | `koder` |
   | Workflow filename | `release.yml` |
   | Environment name | `npm` |
   | Allowed actions | select `npm publish`, because only `npm stage publish` is on by default |

   Do it when the next release is ready. The configuration [expires if nothing is published within 2 days](https://docs.npmjs.com/trusted-publishers), and then you must delete it and create it again.
4. **Publish a version** with the steps below. When it works, select "Require two-factor authentication and disallow tokens" in the publishing access of the package, and revoke old tokens.

## Each release

1. Change `version` in `package.json` in a pull request, and merge it. If the output of `koder add` or `koder doctor` changed, run `pnpm hero` and `pnpm readme` too.
2. Create the tag on that commit of `main`:

   ```bash
   git switch main && git pull
   git tag "v$(jq -r .version package.json)"
   git push origin "v$(jq -r .version package.json)"
   ```

3. Wait for the checks in the Actions tab. The workflow stops if the tag is not the version of `package.json`, or if its commit is not in `main`.
4. Open the artifact `package` of the run and look at its files. Then select "Review deployments" and approve `npm`.
5. Check the result: `npm view @koder-spa/koder version`, and the provenance on the page of the package.

A version with a hyphen, such as `1.0.0-beta.1`, is published with the tag `next`, so `npx @koder-spa/koder` does not install it.

## When something fails

- **Before the approval**: nothing was published. Reject the job, delete the tag, fix the problem in `main` and create the tag again.
- **`npm publish` says 404 or that you must log in**: the trusted publisher does not match, or it expired. Compare each field with the table above.
- **A bad version is published**: publish a fixed one, and run `npm deprecate @koder-spa/koder@VERSION "Use NEXT"`. A version number can never be used twice.

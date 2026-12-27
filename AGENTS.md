# Repository rules

## Keep the repo clean

Do this before every commit and every release:

1. List all tracked files (`git ls-files`).
2. Remove files that are unused, irrelevant, or unrelated to Resolv.
3. Remove template leftovers, old build output, unused assets, and old tool configs.
4. Keep `README.md` and the release notes current: web URL, APK file name, features.
5. Keep signing keys out of the repo. They belong in GitHub secrets.

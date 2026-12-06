export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // scope = FSD slice name: feat(search-skills): add slash hotkey
    "scope-case": [2, "always", "kebab-case"],
  },
};

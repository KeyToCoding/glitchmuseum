# glitchmuseum CLI

```sh
glitchmuseum --help
glitchmuseum verify GM-001 --fixture corrected --json
glitchmuseum export GM-001 > GM-001.json
glitchmuseum verify ./GM-001.json --observed ./observed.json
```

Use the included fixtures to learn a contract. Supply a fixture with mode `observed` to validate evidence from your own producer. JSON input paths are relative to the working directory or absolute paths inside it. Exit codes are 0 for success, 1 for a failing assertion, and 2 for invalid input or an operational error.

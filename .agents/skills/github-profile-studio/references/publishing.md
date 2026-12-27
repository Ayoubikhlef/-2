# Publishing

## Before the first commit

Commits are public forever, author email included. Set the private address in the clone **before** committing:

```
git config --local user.name "Their Name"
git config --local user.email COMMIT_EMAIL      # printed by audit.py
```

`check.py --email COMMIT_EMAIL` confirms it, and also looks at commits that are not pushed yet. If a wrong email was already committed locally, amend it before pushing.

If the repo `LOGIN/LOGIN` does not exist, ask the person to create it on GitHub: *New repository*, public, with exactly their username as its name.

**The old README stays readable in the repo's history.** If it held something they now want gone (a work email, an employer under NDA, a phone number), tell them. Rewriting public history is their decision, never a side effect.

## Try it on a branch

The local preview is close to GitHub, not equal to it. So:

1. Commit on a branch such as `new-profile` and push it.
2. `python scripts/preview.py live https://github.com/LOGIN/LOGIN/blob/new-profile/README.md --out work/live` and look at all three pictures.
3. Fix what differs, then merge to the **default branch from the audit** (it may be `master`), push, and delete the branch.
4. Run `live` again on `https://github.com/LOGIN`. Images can stay cached for a few minutes.

A brand-new repo has no branch to compare with: push to the default branch, check right away and fix forward. If the remote is not on github.com, skip the `live` checks and say they were not done.

**The push is refused?** Stop there and hand it over. The person can push from their own terminal, or drag the contents of `repo/` into *Add file > Upload files* on GitHub.

## Settings

These are the person's own settings, and they change them by hand. Write `work/settings.md` as a before/after table, ready to paste:

- **Profile:** name, bio (160 characters at most, says the same as the page), website, social links, company, location. Leave pronouns and public email alone unless they bring them up.
- **Pins:** up to six, best first. Drop forks, tutorials and old experiments. Prefer three good ones.
- **Featured repos:** a one-line description that says what it does, 3 to 6 topics, the website link.

Say where each field is: *Settings > Public profile*, *Customize your pins* on the profile, and the gear next to *About* on a repo. When they say it is done, run the audit again to confirm.

If a repo should be archived, hidden or deleted, say why and leave it to them.

## 1. config

 ### 1.1 check 
 ```sh
 git config --global --list
 ```
 ```sh
 git config --local --list
 ```
 press q to exit list

 ```
 git remote -v
```

### 2 remove 

 #### 2.2.1 remove specific
 ```sh
 git config --global --unset <key>
 ```
 #### 1.2.2 remove section
 ```sh
 git config --global --remove-section <section>
 ```
 #### 1.2.3 All
 ```sh
 rm ~/.gitconfig

 del %USERPROFILE%\.gitconfig

 Remove-Item $env:USERPROFILE\.gitconfig
 ```


## 2  status
 ```sh
 git status
 ```

## commit
 ### commit
 ```sh 
 git commit -m "message"
 ```
 use `--no-verify` to bypass local hooks

 ### undo / amend commit
  #### last commit keep changes
  ```sh
  git reset --soft HEAD~1
  ```
  #### amend commit
  add new files or update message
  ```sh
  git commit --amend -m "new commit message"
  ```
  
## Multiple account on same pc
[git_multiple_accounts](./git_multiple_accounts.md)

## Hooks

 ### setup hooks locally

 Setup hook path after clone, default is .git/hooks but this path is not committed:

 ```sh
 git config core.hooksPath .githooks
 ```
 ```sh
 git config --local core.hooksPath .githooks/
 ```

 On Unix-like systems, make the hook executable once per clone:

 ```sh
 chmod +x .githooks/pre-commit
 ```

 sample [pre-commit](/.githooks/pre-commit)    


 > The hook rebuilds the index and blocks the commit if `markdown-index.json` is not staged with the generated content. Stage it with `git add markdown-index.json` and commit again. Git hooks can be bypassed with `--no-verify`.


## Rebase
  1. select the commit till which you want to makes changes 
  ```sh
  git rebase -i HEAD~3
  ```  
  OR
  ```sh
  git rebase -i <commit-hash>
  ```
  2. Edit commit with action in the vi editor.  
  example:
  ```vi
  pick commit~1
  squash commit~2
  ```
  3. Add commit message to commit
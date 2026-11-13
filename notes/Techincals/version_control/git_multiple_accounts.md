You can run two Git accounts on the same Windows PC without them conflicting by using folder-based conditional includes for your commit identity and separate SSH keys (or per-repo HTTPS credentials) for authentication. [1, 2, 3] 
I recommend the SSH + Conditional Includes approach because it requires zero manual switching once set up—any repository placed in your "Work" folder automatically uses your work account, while repositories in your "Personal" folder use your personal account.
------------------------------
## Step 1: Organize Your Folders
Create two separate root folders on your PC to keep your repositories isolated:
```
* 
* C:\Users\<YourUsername>\Projects\Personal
* C:\Users\<YourUsername>\Projects\Work
* 
```
------------------------------
## Step 2: Generate Two Separate SSH Keys
Open Git Bash (or PowerShell) and generate a distinct SSH key for each account. [1, 4] 

   1. Personal key:
```   
   ssh-keygen -t ed25519 -C "personal@email.com" -f ~/.ssh/id_ed25519_personal
```   
   2. Work key:
```   
   ssh-keygen -t ed25519 -C "work@email.com" -f ~/.ssh/id_ed25519_work
 ```  
   
(Press Enter when prompted for a passphrase, or enter one if desired.) [4] 

   1. Add keys to your accounts: Copy the contents of ~/.ssh/id_ed25519_personal.pub and add it to your personal account (e.g., on [GitHub SSH Keys Settings](https://github.com/settings/keys)), then repeat with id_ed25519_work.pub for your work account. [4, 5] 

------------------------------
## Step 3: Map SSH Hosts in ~/.ssh/config
Create or open the file C:\Users\<YourUsername>\.ssh\config (no file extension) in Notepad or VS Code and add host aliases: [1, 6] 
(If you use GitLab or Bitbucket, replace github.com with gitlab.com or bitbucket.org.)
------------------------------
## Step 4: Automate Identity & URLs via .gitconfig
Instead of running git config in every single repo, configure Git to switch automatically based on which folder you are in. [3] 

   1. Create C:\Users\<YourUsername>\.gitconfig-personal:
```   
   [user]
       name = Personal Name
       email = personal@email.com
   [url "git@github.com-personal:"]
       insteadOf = git@github.com:
   
```   
2. Create C:\Users\<YourUsername>\.gitconfig-work:
```   
   [user]
       name = Work Name
       email = work@email.com
   [url "git@github.com-work:"]
       insteadOf = git@github.com:
 ```  
3. Update your main C:\Users\<YourUsername>\.gitconfig:
   Add these includeIf blocks at the bottom (note the forward slashes / and trailing slash):
```   
   [includeIf "gitdir:C:/Users/<YourUsername>/Projects/Personal/"]
       path = C:/Users/<YourUsername>/.gitconfig-personal
   
   [includeIf "gitdir:C:/Users/<YourUsername>/Projects/Work/"]
       path = C:/Users/<YourUsername>/.gitconfig-work
 ```  
   
Because of the insteadOf rule, you can copy standard SSH clone URLs (git@github.com:user/repo.git) directly from your browser without manually editing the hostname every time—as long as you clone inside the right folder.

------------------------------

## Alternate for vs code
>.
>  
>>  Below works with VScode 
>  
>.

1. add both credentials in windows credential manager  
      
      1. address :
         ```
         git:https://github.com
         ```
      2. user name : <user.name>
      3. password : github access token

2. set local user.name and user.email ( sometimes even then you will get popup to select account during push )  

3. set remote url with user
   ```
   # in the `library` repo, run:
   git remote set-url origin https://contrib123@example.com/open-source/library.git

   # in the `secret-repo` repo, run:
   git remote set-url origin https://employee9999@example.com/big-company/secret-repo.git
   ```

[follow this link for setup in detail](https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/multiple-users.md)
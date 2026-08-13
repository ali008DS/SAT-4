$git = "C:\Users\Admin\Desktop\PortableGit\bin\git.exe"
$env:HOME = "C:\Users\Admin"
$env:GIT_EXEC_PATH = "C:\Users\Admin\Desktop\PortableGit\mingw64\libexec\git-core"
$env:PATH = "C:\Users\Admin\Desktop\PortableGit\bin;C:\Users\Admin\Desktop\PortableGit\mingw64\bin;" + $env:PATH

& $git init
& $git config user.email "ali008ds@github.com"
& $git config user.name "ali008DS"
& $git add .
& $git commit -m "Initial commit - SAT-4 Kanpur Food Poll"
& $git remote add origin https://github.com/ali008DS/SAT-4.git
& $git branch -M main
& $git push -u origin main

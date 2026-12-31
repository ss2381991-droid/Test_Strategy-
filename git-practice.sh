mkdir git-practice && cd git-practice
git init -b main
git config user.name "Practice Tester"
git config user.email "tester@example.test"
echo "login test" > login.spec.txt
git add login.spec.txt
git commit -m "Add login test"
git switch -c feature/lockout
echo "lockout test" >> login.spec.txt
git commit -am "Add lockout test"
git switch main
echo "logout test" >> login.spec.txt
git commit -am "Add logout test"
git merge feature/lockout      # stops with a conflict: this is expected

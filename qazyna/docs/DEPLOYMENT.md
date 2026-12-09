# Publishing on GitHub Pages (free)

1. Create a GitHub account and a **new public repository** (for example `qazyna`). Do not add a README or license there (they already exist).
2. Easiest way, without the command line: install **GitHub Desktop**, choose *File → Add local repository* (or *Create repository*) for the project folder, then *Publish repository*.
   Command-line way, inside the project folder:
   ```
   git init
   git add .
   git commit -m "Qazyna v1.0"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/qazyna.git
   git push -u origin main
   ```
3. On GitHub open the repository → **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, press Save.
4. After 1–2 minutes the site is at `https://YOUR-NAME.github.io/qazyna/`.
5. To publish changes: commit and push again (GitHub Desktop: *Commit* then *Push origin*). The site updates automatically.

Tips: the site uses relative paths, so it works under `/qazyna/`. A custom domain can be added in Settings → Pages. Test locally before every push.
Public repository note: anyone can view the code; the `LICENSE` file states that it is all rights reserved.

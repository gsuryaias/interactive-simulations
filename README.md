# Interactive Simulations Platform

A state-of-the-art visual laboratory for electrical engineering and machine learning concepts. Built with Vite, React, Tailwind CSS, and Framer Motion.

## 🚀 How to Host on GitHub Pages for FREE

This project is pre-configured to automatically deploy to GitHub Pages using GitHub Actions! Follow these steps to get your simulation library live on the internet:

1. **Create a GitHub Repository**: 
   - Go to GitHub and create a new repository (e.g., `interactive-simulations`).
   
2. **Push your local code to GitHub**:
   Open a terminal in this folder and run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/interactive-simulations.git
   git push -u origin main
   ```

3. **Enable GitHub Actions permission**:
   - Go to your repository settings on GitHub: `Settings` -> `Actions` -> `General`.
   - Under "Workflow permissions", ensure **"Read and write permissions"** is selected and hit Save.

4. **Enable GitHub Pages**:
   - Go to `Settings` -> `Pages`.
   - Under "Build and deployment" Source, click the dropdown and select **"GitHub Actions"**.

That's it! Every time you push a new simulation `.jsx` file to your `main` branch, the `.github/workflows/deploy.yml` action will automatically build your app and publish it to `https://YOUR_USERNAME.github.io/interactive-simulations/` in about 60 seconds!

---

## Local Development

```bash
# Install dependencies
npm install

# Start local server at localhost:5173
npm run dev
```

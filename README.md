# Orbit Scientific Calculator

A responsive, dependency-free scientific calculator that runs in any modern browser.

## Run

Open `index.html` in a browser, or start a local web server from this directory:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Build Configuration

Orbit is a static, dependency-free application. It has no compile or bundling step, so the build output is the project directory itself. Deploy all of these files while preserving their relative paths:

```text
index.html
styles.css
app.js
calculator.mjs
```

### Requirements

- A modern browser with ES module support
- Python 3 for the local development server
- Node.js 18 or newer for running the test suite

### Development Server

Start the app from the repository root:

```sh
python3 -m http.server 8000
```

The app is available at `http://localhost:8000`. Stop the server with `Ctrl+C`.

### Static Hosting

Because Orbit is a static application, it can be deployed to any static host without installing dependencies or running a build command.

#### Pre-deployment checklist

1. Confirm that `index.html`, `styles.css`, `app.js`, and `calculator.mjs` are in the deployment root.
2. Run the automated tests:

   ```sh
   node --test
   ```

3. Start a local server and open the application:

   ```sh
   python3 -m http.server 8000
   ```

4. Verify the calculator loads at `http://localhost:8000`, browser console messages are clear, and keyboard and button calculations work.

No environment variables, secrets, databases, or server-side runtime configuration are required.

#### GitHub Pages

Deploy directly from the repository:

1. Open **Settings > Pages** in the GitHub repository.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose the `main` branch and `/ (root)` folder.
4. Save the configuration and wait for the Pages deployment to finish.

The site will be available at the Pages URL shown in the repository settings. When the repository is served from a project subpath, keep the existing relative asset paths in `index.html`; do not rename or move `styles.css`, `app.js`, or `calculator.mjs`.

#### Netlify or Vercel

Create a new static site from this repository with the following settings:

| Setting | Recommended value |
| --- | --- |
| Repository root / project directory | Repository root |
| Framework preset | Other or static HTML |
| Build command | No build command |
| Publish / output directory | `.` or repository root |
| Node.js version | 18 or newer, if the test suite is run during CI |

Deploys do not require environment variables. Do not configure a framework build step or package installation unless a deployment pipeline is intentionally added.

#### nginx

Serve the repository directory as the website root:

```nginx
server {
    listen 80;
    server_name calculator.example.com;
    root /var/www/orbit;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Copy `index.html`, `styles.css`, `app.js`, and `calculator.mjs` to `/var/www/orbit`, reload nginx, and enable TLS with the server's standard certificate tooling.

#### Deployment requirements

- HTTPS is recommended for public deployments.
- The host must serve `.mjs` JavaScript modules with an appropriate JavaScript MIME type, usually `text/javascript`.
- SPA-style fallback routing is not required because Orbit uses a single `index.html` entry page.
- Cache static assets only when cache invalidation is configured for new deployments.
- The browser must allow ES modules and the JavaScript APIs used by the application.

## Features

- Arithmetic, parentheses, powers, factorials, percentages, and implicit multiplication
- Trigonometric and inverse trigonometric functions, square roots, logarithms, absolute value, and exponentials
- Degree/radian modes, π, e, and the previous answer (`Ans`)
- Memory controls and a clickable calculation history
- Keyboard input, responsive layout, and accessible labels

Expressions are parsed by the included calculator engine; they are never executed as JavaScript.

## Tests

Run the calculator engine tests with Node.js:

```sh
node --test
```

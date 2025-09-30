const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");
const { execSync } = require("child_process");

// CSV ফাইল পড়া
const csvFile = path.join(__dirname, "websites.csv"); // src এর ভিতরের CSV
const csvData = fs.readFileSync(csvFile, "utf8");

// CSV ডাটা parse করা
const records = parse(csvData, {
  columns: true,
  skip_empty_lines: true,
});

// build ফোল্ডার তৈরি (src এর বাইরে)
const buildDir = path.join(__dirname, "../build");
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir);
}

// প্রতিটা ওয়েবসাইটের জন্য React app তৈরি
records.forEach((site) => {
  const siteDir = path.join(buildDir, site.domain);

  console.log(`📦 Generating React app for: ${site.domain}`);

  // ফোল্ডার তৈরি
  if (!fs.existsSync(siteDir)) {
    fs.mkdirSync(siteDir);
  }

  // package.json তৈরি
  const packageJson = {
    name: site.domain.replace(/\./g, "-"),
    version: "1.0.0",
    private: true,
    scripts: {
      start: "react-scripts start",
      build: "react-scripts build",
    },
    dependencies: {
      react: "^18.0.0",
      "react-dom": "^18.0.0",
      "react-scripts": "5.0.1",
    },
  };
  fs.writeFileSync(
    path.join(siteDir, "package.json"),
    JSON.stringify(packageJson, null, 2)
  );

  // src ফোল্ডার তৈরি
  const srcDir = path.join(siteDir, "src");
  if (!fs.existsSync(srcDir)) {
    fs.mkdirSync(srcDir);
  }

  // index.js তৈরি
  fs.writeFileSync(
    path.join(srcDir, "index.js"),
    `
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
`
  );

  // App.js তৈরি
  fs.writeFileSync(
    path.join(srcDir, "App.js"),
    `
import React from "react";
import Hero from "./Hero";
import Contact from "./Contact";

export default function App() {
  return (
    <div style={{textAlign: "center", marginTop: "50px"}}>
      <Hero />
      <Contact />
    </div>
  );
}
`
  );

  // Hero.js তৈরি
  fs.writeFileSync(
    path.join(srcDir, "Hero.js"),
    `
import React from "react";

export default function Hero() {
  return <h1>${site.title} - Quick delivery service in dhaka.</h1>;
}
`
  );

  // Contact.js তৈরি
  fs.writeFileSync(
    path.join(srcDir, "Contact.js"),
    `
import React from "react";

export default function Contact() {
  return (
    <>
      <p>Phone: ${site.phone}</p>
      <p>Address: ${site.address}</p>
    </>
  );
}
`
  );

  // public/index.html তৈরি
  const publicDir = path.join(siteDir, "public");
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir);
  }
  fs.writeFileSync(
    path.join(publicDir, "index.html"),
    `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${site.title}</title>
</head>
<body>
  <div id="root"></div>
</body>
</html>
`
  );

  console.log(`✅ ${site.domain} React app generated!`);
});

console.log("🎉 All React apps generated successfully inside /build!");

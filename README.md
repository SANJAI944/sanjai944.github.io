<img align="right" src="./standing.webp" width="112" alt="Sanjai T.">

# Sanjai T. · SANJAI OS

[**Open portfolio**](https://sanjai944.github.io/) · [Browse projects](https://sanjai944.github.io/#work) · [Résumé (PDF)](https://sanjai944.github.io/Sanjai_T_Resume.pdf)

I’m an Electronics and Communication Engineering student interested in embedded systems, networking and machine learning. I built this portfolio so you can try my projects in a browser and follow each demo back to its source.

## Seven browser demos

| Project | What to try | Source and documentation |
| --- | --- | --- |
| [Fragment Lab](https://sanjai944.github.io/demos/fragment/) | Take one of four WAN links offline and compare UDP delivery before and after the outage. | [Model and tests](./demos/fragment/) |
| [AI Calculator](https://sanjai944.github.io/AI-Calculator/) | Type an expression or say “nine times three” in a browser with speech recognition. | [AI-Calculator](https://github.com/SANJAI944/AI-Calculator) |
| [AI Theft Detection](https://sanjai944.github.io/demos/vision/) | Count people in a photo or camera feed. The browser uses COCO-SSD. The Python version uses YOLOv8. Neither determines intent. | [AI-Theft-Detection](https://github.com/SANJAI944/AI-Theft-Detection) |
| [Air Quality Prediction](https://sanjai944.github.io/demos/air/) | Change pollutant readings and inspect how the decision trees vote. | [Air-Quality-Prediction](https://github.com/SANJAI944/Air-Quality-Prediction) |
| [AI Health Monitoring System](https://sanjai944.github.io/demos/health/) | Compare fictional profiles in a classification exercise with no clinical use. | [AI-Health-Monitoring-System](https://github.com/SANJAI944/AI-Health-Monitoring-System) |
| [AI Customer Support Chatbot](https://sanjai944.github.io/demos/chat/) | Ask a fictional shop about returns, orders or warranties. | [customer-support-chatbot](https://github.com/SANJAI944/customer-support-chatbot) |
| [Smart Lock System · Python](https://sanjai944.github.io/demos/lock/) | Set a temporary passphrase and unlock a simulated door. Use a made-up passphrase. | [Smart-Lock-System](https://github.com/SANJAI944/Smart-Lock-System) |

The [project gallery](https://sanjai944.github.io/#work) also describes **IoT Smart Home Automation**, **Smart Lock System · ESP32** and **AI-Based Disease Prediction**. These three cards currently have no public source or demo links.

## Explore the portfolio

- Open **Demo board**, use the arrow keys to select a project, then choose **Launch demo**.
- Press **Ctrl+K** or **⌘K** to jump between sections.
- Use the portrait controls to explore eight viewing angles. **Pause motion** stops animation, and the site respects the reduced-motion preference.

## Run locally

The portfolio uses HTML, CSS and vanilla JavaScript. With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/SANJAI944/sanjai944.github.io.git
cd sanjai944.github.io
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local portfolio](http://127.0.0.1:8000/) or [local Fragment Lab](http://127.0.0.1:8000/demos/fragment/). On Windows, use `py -3` in place of `python3` if needed.

The portfolio buttons point to published demos. To test local changes, open the corresponding path under `/demos/` directly. AI Calculator lives in its own repository. The vision demo needs internet access to load its model. Camera and voice features may request browser permissions.

## Repository guide

| File or directory | Purpose |
| --- | --- |
| [index.html](./index.html) | Page content, project data, filters and project links |
| [os.css](./os.css) · [os.js](./os.js) | Layout, motion settings and interactive elements |
| [silicon.js](./silicon.js) · [studio.js](./studio.js) | Animated chip, expanded portrait viewer and demo board |
| [demos/](./demos/) | Six browser demos, including [Fragment Lab](./demos/fragment/README.md) |
| [Sanjai_T_Resume.pdf](./Sanjai_T_Resume.pdf) | Downloadable résumé |

### Check Fragment Lab

With a recent version of Node.js, run the test suite from the repository root. No npm packages are required.

```sh
node demos/fragment/test.js
```

The tests cover 96 network scenarios and packet fragmentation checks. Fragment Lab simulates traffic locally and sends no network packets.

### Update a project

Edit the project entry in `index.html`. If you add or reorder demos, update the matching labels and descriptions in `studio.js`. Check the project card, demo board, return link and project README together before publishing.

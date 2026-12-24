# Visual Vortex 3.0

Website for Visual Vortex 3.0, a design-first hackathon at Rishihood University, 23-24 January 2027.

Plain HTML, CSS and JavaScript. There is no build step: open `index.html`, or serve the folder with any static server.

The doodle wall needs its small server too: run `python3 dev.py` and open http://localhost:4173. On Vercel it stays hidden until an Upstash Redis store is connected to the project.

To take a doodle down, set `DOODLE_KEY` in Vercel to a long passcode, redeploy, then open the site with `?tidy` on the end and type it in. With `dev.py` the passcode is in that file.

Its classifier learned from [Quick, Draw!](https://github.com/googlecreativelab/quickdraw-dataset) by Google and the [Do Not Draw a Penis appendix](https://github.com/studiomoniker/Quickdraw-appendix) by Moniker, both CC BY 4.0.

The buttons say "Registrations opening soon" until you paste the Unstop page into `REGISTER_URL` at the top of `script.js`. They then turn into Register links.

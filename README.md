# Hyderabad Weather Desk

A sample weather dashboard built with HTML, CSS, and JavaScript.

Open index.html, or run python -m http.server 8000 from this folder and open http://localhost:8000.

## Week 1

Built a static layout with a labeled search form, a current-weather card, and a horizontally scrollable seven-day forecast.

## Week 2

The sampleWeather object stores current weather and the seven forecast days. JavaScript renders the dashboard from those values.

- Switch units to convert every displayed temperature. Stored temperatures stay in Celsius.
- Enter a city name to update the heading. The weather values remain sample data.
- Submit an empty or whitespace-only search to see the validation message.
- Change a value in sampleWeather and refresh to see the updated value.

There is no live weather API in this milestone.

## Week 3

The dashboard fetches live weather from [Open-Meteo](https://open-meteo.com/). It loads Hyderabad first. Search sends a city name to the geocoding API, then uses the coordinates to request current weather and a seven-day forecast. No API key is needed. Internet access is required.

- Try a real city such as Pune or London.
- Switch between Celsius and Fahrenheit after the forecast loads.
- Try a made-up city to see the not-found message.
- Set your browser network to Offline and search again. An error appears and the latest successful forecast stays visible. Turn networking back on to retry.

The Week 1 and Week 2 sections describe the earlier milestones. Week 3 replaces sample data with API responses.

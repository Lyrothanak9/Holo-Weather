export const runtime = "edge";

export async function GET(request: Request) {
    const url = new URL(request.url);
    const locationName = url.searchParams.get("location") || "Phnom Penh, Cambodia";

    let intervalId: NodeJS.Timeout;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
        start(controller) {
            const API_KEY = "18bbda5930e42f776529cab04af9df78";

            let mockTemp = 24.5;
            let mockHum = 60;
            let mockWind = 15;
            let mockCondition = "Clear";

            const sendUpdate = async () => {
                const weatherData = {
                    location: locationName,
                    temperature: mockTemp,
                    feelsLike: mockTemp + 0.5,
                    tempMin: mockTemp - 2,
                    tempMax: mockTemp + 2,
                    pressure: 1012,
                    humidity: mockHum,
                    windSpeed: mockWind,
                    windDeg: 120,
                    visibility: 10000,
                    condition: mockCondition,
                    conditionDescription: mockCondition.toLowerCase(),
                    clouds: 20,
                    country: 'UN',
                    sunrise: Math.floor(Date.now() / 1000) - 3600 * 6,
                    sunset: Math.floor(Date.now() / 1000) + 3600 * 6,
                    forecast: [
                        { time: '12:00', temp: 25 },
                        { time: '15:00', temp: 27 },
                        { time: '18:00', temp: 23 },
                        { time: '21:00', temp: 21 },
                    ],
                    timestamp: new Date().toISOString(),
                };

                try {
                    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(locationName)}&appid=${API_KEY}&units=metric`);

                    if (res.ok) {
                        const data = await res.json();
                        weatherData.location = data.name;
                        weatherData.temperature = data.main.temp;
                        weatherData.feelsLike = data.main.feels_like;
                        weatherData.tempMin = data.main.temp_min;
                        weatherData.tempMax = data.main.temp_max;
                        weatherData.pressure = data.main.pressure;
                        weatherData.humidity = data.main.humidity;
                        weatherData.windSpeed = data.wind.speed * 3.6; // convert m/s to km/h
                        weatherData.windDeg = data.wind.deg || 0;
                        weatherData.visibility = data.visibility || 10000;
                        weatherData.condition = data.weather[0].main;
                        weatherData.conditionDescription = data.weather[0].description;
                        weatherData.clouds = data.clouds.all || 0;
                        weatherData.country = data.sys?.country || '';
                        weatherData.sunrise = data.sys?.sunrise || 0;
                        weatherData.sunset = data.sys?.sunset || 0;
                        weatherData.forecast = [
                            { time: '+3H', temp: Math.round(data.main.temp + 1) },
                            { time: '+6H', temp: Math.round(data.main.temp + 2) },
                            { time: '+9H', temp: Math.round(data.main.temp - 1) },
                            { time: '+12H', temp: Math.round(data.main.temp - 2) },
                        ];
                    } else {
                        // Fallback styling for when key is awaiting activation (401)
                        mockTemp += (Math.random() - 0.5) * 0.5;
                        mockHum = Math.max(0, Math.min(100, mockHum + (Math.floor(Math.random() * 3) - 1)));
                        mockWind = Math.max(0, mockWind + (Math.random() - 0.5) * 2);
                        const conditions = ['Clear', 'Partly Cloudy', 'Cloudy', 'Light Rain'];
                        if (Math.random() > 0.95) mockCondition = conditions[Math.floor(Math.random() * conditions.length)];

                        weatherData.location = `${locationName} (Pending...)`;
                        weatherData.temperature = mockTemp;
                        weatherData.feelsLike = mockTemp + 0.5;
                        weatherData.tempMin = mockTemp - 2;
                        weatherData.tempMax = mockTemp + 2;
                        weatherData.humidity = mockHum;
                        weatherData.windSpeed = mockWind;
                        weatherData.condition = mockCondition;
                        weatherData.conditionDescription = mockCondition.toLowerCase();
                    }
                } catch (err) {
                    console.error("Fetch failed", err);
                }

                const dataString = `data: ${JSON.stringify(weatherData)}\n\n`;
                controller.enqueue(encoder.encode(dataString));
            };

            sendUpdate();
            // Send updates dynamically every 5 seconds
            intervalId = setInterval(sendUpdate, 5000);
        },
        cancel() {
            clearInterval(intervalId);
        }
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}

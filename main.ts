import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod"


// 1. Crear el servidor
// Es la interfaz principal con el protocolo MCP. Maneja la comunicacion entre el cliente y el servidor.

const server = new McpServer({
    name: 'Demo',
    version: '1.0.0'
})

// 2. Definir las herramientas
// Las herramientas le permiten al LLM realizar acciones a traves de tu servidor
server.tool(
    'fetch-weather', // Titulo de la herramienta
    'Tool to fetch the weather of a city', // Descripcion de la herramienta
    {
        city: z.string().describe('City name'),
    },
    async ({ city }) => {

        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=10&language=en&format=json`)

        const data = await response.json()

        if(data.length === 0) {
           return {
                content: [
                    {
                        type: 'text',
                        text: `No se encontro la informacion para la ciudad ${city}`
                    }
                ]
            } 
        }

        const {latitude, longitude} = data.results[0];

        // console.log(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,rain,precipitation_probability,precipitation,is_day&forecast_days=1`)

        const responseWeather = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,rain,precipitation_probability,precipitation,is_day&forecast_days=1`);

        const weatherData = await responseWeather.json();

        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(weatherData, null, 2)
                }
            ]
        }
    }
)

// 3. Escuchar las conexiones del cliente
const transport = new StdioServerTransport()
await server.connect(transport)
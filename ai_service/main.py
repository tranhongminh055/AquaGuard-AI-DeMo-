import json
import logging
from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import paho.mqtt.client as mqtt
from model_engine import WaterQualityAnalyzer

# Config
MQTT_BROKER = "broker.hivemq.com"
MQTT_PORT = 1883
TOPIC_DATA = "aquaguard_capstone_v1/sensor_data"
TOPIC_ALERT = "aquaguard_capstone_v1/alerts"
TOPIC_SCENARIO = "aquaguard_capstone_v1/scenario"

app = FastAPI(title="AquaGuard AI Service", description="AI Risk Classification, 30-60m Forecasting & Research Evaluation Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

analyzer = WaterQualityAnalyzer()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AquaGuard-AI")

mqtt_client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION1, client_id="AquaGuard-FastAPI-Service")

latest_system_state = None

def on_connect(client, userdata, flags, rc):
    logger.info(f"FastAPI connected to MQTT Broker with result code {rc}")
    client.subscribe(TOPIC_DATA)

def on_message(client, userdata, msg):
    global latest_system_state
    try:
        payload = msg.payload.decode('utf-8')
        data = json.loads(payload)
        logger.info(f"Received IoT Telemetry: Temp={data.get('temperature')}C, pH={data.get('ph')}, Scenario={data.get('scenario', 'NORMAL')}")
        
        # Analyze data via AI Engine
        result = analyzer.analyze(data)
        
        # Update global state
        latest_system_state = {
            "sensorData": data,
            "aiAnalysis": result
        }
        
        # Trigger hardware alert (LED & Buzzer) if DANGER or EMERGENCY, otherwise turn off immediately
        if result['risk_level'] in ["DANGER", "EMERGENCY"]:
            client.publish(TOPIC_ALERT, "ALARM_ON", retain=True)
            logger.warning(f"Triggered Hardware Alert: ALARM_ON for level {result['risk_level']}")
        else:
            client.publish(TOPIC_ALERT, "ALARM_OFF", retain=True)
            logger.info(f"Deactivated Hardware Alert: ALARM_OFF for level {result['risk_level']}")
            
    except Exception as e:
        logger.error(f"Error processing MQTT message: {e}")

mqtt_client.on_connect = on_connect
mqtt_client.on_message = on_message

@app.on_event("startup")
async def startup_event():
    try:
        mqtt_client.connect(MQTT_BROKER, MQTT_PORT, 60)
        mqtt_client.loop_start()
        # Wipe out any old retained alarm on MQTT Broker on startup
        mqtt_client.publish(TOPIC_ALERT, "ALARM_OFF", retain=True)
        logger.info("MQTT Client Background Loop Started - Cleared Retained Alerts")
    except Exception as e:
        logger.error(f"MQTT startup connection failed: {e}")

@app.on_event("shutdown")
async def shutdown_event():
    mqtt_client.loop_stop()
    mqtt_client.disconnect()
    logger.info("MQTT Client Stopped")

@app.get("/")
def read_root():
    return {
        "status": "AquaGuard AI Service is active",
        "target_species": "Cá lóc (Snakehead fish)",
        "capabilities": ["Risk Classification", "30-60m Forecasting", "XAI Driver Attribution", "Research Evaluation"]
    }

@app.get("/latest")
def get_latest_data():
    return latest_system_state

@app.post("/analyze")
def analyze_manual_data(data: dict):
    # Endpoint to allow Spring Boot or Web UI to pass manual data (NH3, NO2) or update state
    result = analyzer.analyze(data)
    global latest_system_state
    latest_system_state = {
        "sensorData": data,
        "aiAnalysis": result
    }
    # Check alert trigger
    if result['risk_level'] in ["DANGER", "EMERGENCY"]:
        mqtt_client.publish(TOPIC_ALERT, "ALARM_ON")
    elif result['risk_level'] == "SAFE":
        mqtt_client.publish(TOPIC_ALERT, "ALARM_OFF")
        
    return result

@app.post("/scenario/{scenario_name}")
def switch_scenario(scenario_name: str):
    # Allows live demo controller to switch IoT telemetry simulation scenarios instantly
    mqtt_client.publish(TOPIC_SCENARIO, scenario_name)
    logger.info(f"Published scenario command: {scenario_name}")
    return {"status": "success", "active_scenario": scenario_name}

@app.get("/evaluation")
def get_evaluation_metrics():
    # Scientific research comparison metrics endpoint (Section 4 & 7 of Proposal)
    return analyzer.get_evaluation_report()

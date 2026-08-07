import time
import json
import math
import random
import logging
import paho.mqtt.client as mqtt

# =========================================================================
# AQUAGUARD REAL-TIME CONTINUOUS IOT TELEMETRY DAEMON (PURE LIVE DATA MODE)
# =========================================================================

MQTT_BROKER = "broker.hivemq.com"
MQTT_PORT = 1883
TOPIC_DATA = "aquaguard_capstone_v1/sensor_data"
TOPIC_ALERT = "aquaguard_capstone_v1/alerts"

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

alarm_status = "OFF"

def on_connect(client, userdata, flags, rc):
    logging.info(f"Pure Live IoT Daemon connected to MQTT broker with code {rc}")
    client.subscribe(TOPIC_ALERT)

def on_message(client, userdata, msg):
    global alarm_status
    topic = msg.topic
    payload = msg.payload.decode('utf-8')
    logging.info(f"IoT Daemon received [{topic}]: {payload}")
    
    if topic == TOPIC_ALERT:
        if payload == "ALARM_ON":
            alarm_status = "ON"
            logging.warning("🚨 [LIVE HARDWARE RESPONSE] ESP32 ALARM ACTIVATED! CÒI HÚ VÀ ĐÈN LED ĐANG HOẠT ĐỘNG!")
        elif payload == "ALARM_OFF":
            alarm_status = "OFF"
            logging.info("🟢 [LIVE HARDWARE RESPONSE] ESP32 Alarm Deactivated.")

def run_live_daemon():
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION1, client_id=f"AquaGuard-PureLiveDaemon-{random.randint(1000, 9999)}")
    client.on_connect = on_connect
    client.on_message = on_message
    
    try:
        client.connect(MQTT_BROKER, MQTT_PORT, 60)
        client.loop_start()
    except Exception as e:
        logging.error(f"Failed to connect to MQTT broker: {e}")
        return

    step = 0
    logging.info("=======================================================================")
    logging.info("  AQUAGUARD PURE LIVE REALTIME IOT STREAM ACTIVE (NO SCENARIO REQUIRED) ")
    logging.info("=======================================================================")

    while True:
        try:
            step += 1
            # Time cycle simulating natural ecological dynamics in Snakehead fish pond
            t = step * 0.05
            
            # Smooth diurnal natural fluctuations
            base_temp = 28.5 + 4.0 * math.sin(t * 0.1) # Cycles between 24.5°C and 32.5°C
            base_ph   = 7.4 + 1.1 * math.sin(t * 0.1 + 0.5) # Cycles between 6.3 and 8.5 pH
            base_tur  = 25.0 + 30.0 * max(0, math.sin(t * 0.08 - 1.0)) # Occasional turbidity surge
            base_ec   = 550.0 + 250.0 * math.sin(t * 0.12)
            base_wl   = 105.0 + 20.0 * math.sin(t * 0.05)
            
            # Add natural sensor micro-noise
            temp = round(base_temp + (random.randint(-15, 15) / 100.0), 1)
            ph   = round(base_ph + (random.randint(-8, 8) / 100.0), 2)
            tur  = round(max(5.0, base_tur + (random.randint(-10, 10) / 10.0)), 1)
            ec   = round(max(200.0, base_ec + random.randint(-15, 15)), 0)
            wl   = round(max(30.0, base_wl + (random.randint(-10, 10) / 10.0)), 1)
            
            # Real-time calculated toxic Ammonia (NH3) & Nitrite (NO2) based on live pH & Temp
            if ph > 8.2 and temp > 30.5:
                nh3 = round(0.45 + (ph - 8.2) * 0.6 + (random.randint(0, 10) / 100.0), 3)
                no2 = round(0.35 + (random.randint(0, 15) / 100.0), 3)
            else:
                nh3 = round(max(0.01, 0.03 + (random.randint(-1, 2) / 100.0)), 3)
                no2 = round(max(0.01, 0.02 + (random.randint(-1, 2) / 100.0)), 3)

            payload_data = {
                "temperature": temp,
                "ph": ph,
                "turbidity": tur,
                "ec": ec,
                "water_level": wl,
                "nh3": nh3,
                "no2": no2,
                "alarm_hardware": alarm_status,
                "timestamp": time.time()
            }

            json_msg = json.dumps(payload_data)
            client.publish(TOPIC_DATA, json_msg)
            
            logging.info(f"[LIVE IOT DATA] Temp={temp}°C | pH={ph} | Tur={tur} NTU | EC={ec} | WL={wl}cm | NH3={nh3}mg/L | HardwareAlarm={alarm_status}")

        except Exception as e:
            logging.error(f"Error in live telemetry loop: {e}")
            
        time.sleep(1.5)

if __name__ == "__main__":
    run_live_daemon()

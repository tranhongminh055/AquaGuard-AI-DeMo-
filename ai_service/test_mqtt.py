import paho.mqtt.client as mqtt
import time

def on_connect(client, userdata, flags, rc):
    print('Connected with rc:', rc)
    client.subscribe('aquaguard_capstone_v1/sensor_data')

def on_message(client, userdata, msg):
    print('Msg received!', msg.topic, msg.payload)

c = mqtt.Client()
c.on_connect = on_connect
c.on_message = on_message
c.connect('broker.hivemq.com', 1883, 60)
c.loop_start()

time.sleep(3)
c.loop_stop()

import mqtt from 'mqtt';

//kết nối tới public MQTT Broker free
const brokerUrl = 'mqtt://broker.emqx.io';
const client = mqtt.connect(brokerUrl);

const TOPIC = 'monitoring/system/cpu';

client.on('connect',()=>{
    console.log(' MQTT Client đã kết nối thành công tới Broker!');

    //1. Subcriber đăng ký dữ liệu từ topic
    client.subscribe(TOPIC, (err)=>{
        if(!err){
            console.log(` đăng ký topic thành công vào topic: ${TOPIC}`);
        }
    });
    //2. Publisher: giả lập 1 agent cứ 2s/1 lần gửi dữ liệu thông số CPU
    setInterval(()=>{
        const mockCpuLoad= (Math.random()*100).toFixed(2); //giả lập thông số CPU load
        const payload = JSON.stringify({
            timeStamp: new Date().toISOString(),
            cpu: '${mockCpuLoad}%'
        });
        
        console.log('[Publisher] đang gửi dữ liệu CPU: ${payload}');
        client.publish(TOPIC,payload);
    },2000);
});

//3.Xử lý khi nhận được tin từ topic đã subscriber
client.on('message', (topic,message)=>{
    if(topic ===TOPIC){
        const data = JSON.parse(message.toString());
        console.log('[Subscriber] đã nhận được dữ liệu realtime CPU:', data);
    }
});

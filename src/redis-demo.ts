import { createClient } from 'redis';

async function runRedisDemo() {
    //Khởi tạo client kêt nối vs Redis local (mặc định là post 6379)
    const client = createClient({
        url: 'redis://localhost:6379'
    });
    client.on('error', (err) => console.error('Lỗi kết nối Redis:', err));
    await client.connect();
    console.log('Đã kết nối thành công tới Redis!');

    const CACHE_KEY = 'monitoring:server01:status';

    //Tình huống giả lập
    async function getServerStatus(serverId: string) {
        console.log('\n yêu cầu trạng thái của server: ${serverId}---');

        //kiểm tra xem có cache hay không
        const cacheData = await client.get(CACHE_KEY);

        if (cacheData) {
            console.log('Đã tìm thấy dữ liệu trong cache: ${cacheData}');
            return JSON.parse(cacheData);
        }

        // cache miss - giả lập truy vấn dữ liệu chậm
        console.log('CACHE MISS!! Đang truy vấn dữ liệu...');
        await new Promise(resolve => setTimeout(resolve, 2000)); // giả lập độ trễ 2s

        const dbData = {
            id: serverId,
            status: 'OK',
            uptime: '99.99%',
            fetchedAt: new Date().toLocaleString()
        };

        //3. lưu kết quả vào Redis Cache với thời gian hết hạn 10s
        //sau 10s dữ liệu sẽ tự động bị xóa khỏi cache
        await client.setEx(CACHE_KEY, 10, JSON.stringify(dbData));
        console.log('Dữ liệu đã được lưu vào cache (hết hạn sau 10s)');
        return dbData;
    }

    // chạy thử lần 1: sẽ bị Cache miss (2s)
    await getServerStatus('sever01');

    // chạy thử lần 2 lập tức : sẽ bị Cache hit(tức thì)
    await getServerStatus('server01');

    // chạy thử lần 3 ngay : vẫn ăn cache hit
    await getServerStatus('server01');

    console.log('Đợi 11 giây cho cache hết hạn...');
    await new Promise(resolve => setTimeout(resolve, 11000));

    // Chạy thử lần 4: Cache đã hết hạn, sẽ lại bị Cache Miss và vào DB lấy lại dữ liệu mới
    await getServerStatus('server01');

    // Ngắt kết nối khi hoàn thành demo
    await client.disconnect();
}

runRedisDemo();


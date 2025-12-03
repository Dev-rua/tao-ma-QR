let currentType = 'url';
let currentLogo = ""; // Logo ở giữa
let uploadedBgImage = ""; // Ảnh nền phía sau

// Khởi tạo QR Code
const qrCode = new QRCodeStyling({
    width: 230,
    height: 230,
    type: "svg",
    data: "https://google.com",
    image: "",
    dotsOptions: { color: "#000000", type: "rounded" },
    backgroundOptions: { color: "#ffffff" },
    imageOptions: { crossOrigin: "anonymous", margin: 5 }
});

qrCode.append(document.getElementById("qr-canvas"));

// Hàm chuyển tab
function switchType(type) {
    currentType = type;
    document.querySelectorAll('.type-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');
    document.querySelectorAll('.input-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(`form-${type}`).classList.add('active');
    updateQR();
}

// Hàm lấy dữ liệu
function getData() {
    if (currentType === 'url') return document.getElementById('inp-url').value || "https://google.com";
    if (currentType === 'text') return document.getElementById('inp-text').value || "Hello Cute World";
    if (currentType === 'wifi') {
        const ssid = document.getElementById('inp-wifi-ssid').value;
        const pass = document.getElementById('inp-wifi-pass').value;
        const type = document.getElementById('inp-wifi-type').value;
        return `WIFI:T:${type};S:${ssid};P:${pass};;`;
    }
    if (currentType === 'email') {
        const to = document.getElementById('inp-email-to').value;
        const body = document.getElementById('inp-email-body').value;
        return `mailto:${to}?body=${encodeURIComponent(body)}`;
    }
}

// Các hàm xử lý ảnh
function setSticker(url) {
    currentLogo = url;
    updateQR();
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            currentLogo = e.target.result;
            updateQR();
        }
        reader.readAsDataURL(file);
    }
}

function handleBgUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedBgImage = e.target.result;
            updateQR();
        }
        reader.readAsDataURL(file);
    }
}

function clearBgImage() {
    uploadedBgImage = "";
    document.getElementById('inp-bg').value = "";
    updateQR();
}

// --- HÀM CẬP NHẬT (Đã chỉnh độ mờ) ---
function updateQR() {
    const data = getData();
    let dotColor = document.getElementById('color-dots').value;
    let bgColor = document.getElementById('color-bg').value;
    const dotStyle = document.getElementById('style-dots').value;
    const qrContainer = document.getElementById('qr-canvas');
    
    if (uploadedBgImage) {
        // 1. Gán ảnh nền
        qrContainer.style.backgroundImage = `url(${uploadedBgImage})`;
        
        // 2. Nền trong suốt
        bgColor = 'transparent';
        
        // 3. CHỈNH ĐỘ MỜ TẠI ĐÂY:
        // Cộng thêm '66' vào mã màu hex -> Độ đậm còn khoảng 40% (Rất trong)
        if(dotColor.length === 7) { 
            dotColor += '66'; 
        }
    } else {
        qrContainer.style.backgroundImage = 'none';
    }

    qrCode.update({
        data: data,
        image: currentLogo,
        dotsOptions: { color: dotColor, type: dotStyle },
        backgroundOptions: { color: bgColor },
        cornersSquareOptions: { type: dotStyle === 'rounded' || dotStyle === 'dots' ? 'extra-rounded' : 'square', color: dotColor }
    });
}

function toggleAccordion(header) {
    const body = header.nextElementSibling;
    body.classList.toggle('open');
    header.querySelector('i').classList.toggle('fa-chevron-down');
    header.querySelector('i').classList.toggle('fa-chevron-up');
}

// --- HÀM TẢI XUỐNG ĐÃ SỬA ---
function downloadQR() {
    // Nếu có ảnh nền -> Dùng html2canvas chụp lại vùng hiển thị
    if (uploadedBgImage) {
        const element = document.getElementById("qr-canvas");
        
        // Lưu lại border-radius cũ
        const originalRadius = element.style.borderRadius;
        // Tạm thời bỏ bo góc để ảnh tải về vuông vức
        element.style.borderRadius = "0";

        // Sử dụng thư viện html2canvas để chụp ảnh
        // (Lưu ý: Phải có thư viện html2canvas trong file index.html mới chạy được)
        html2canvas(element, {
            useCORS: true,       // Cho phép tải ảnh từ nguồn khác
            scale: 3,            // Tăng độ nét lên 3 lần
            backgroundColor: null 
        }).then(canvas => {
            // Tạo thẻ a ảo để tải ảnh về
            const link = document.createElement('a');
            link.download = 'cute-qr-background.png';
            link.href = canvas.toDataURL("image/png");
            link.click();

            // Trả lại bo góc cũ cho giao diện
            element.style.borderRadius = originalRadius;
        }).catch(err => {
            console.error("Lỗi:", err);
            alert("Đã có lỗi khi tạo ảnh nền. Hãy thử tải lại trang nhé!");
        });
    } 
    // Nếu KHÔNG có ảnh nền -> Tải vector bình thường
    else {
        qrCode.download({ name: "cute-qr", extension: "png" });
    }
}
document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const urlInput = document.getElementById('url-input');
    const color1Input = document.getElementById('color1');
    const color2Input = document.getElementById('color2');
    const styleSelect = document.getElementById('style-select');
    const downloadBtn = document.getElementById('download-btn');
    const canvasContainer = document.getElementById('canvas');
    const logoOptions = document.querySelectorAll('.logo-option');
    const logoUpload = document.getElementById('logo-upload');
    const autoColorCheckbox = document.getElementById('auto-color-checkbox');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // --- State Management ---
    let selectedLogo = 'https://img.icons8.com/color/48/000000/instagram-new--v1.png'; // Default logo
    let qrCode; // To hold the QRCodeStyling instance
    const colorThief = new ColorThief();

    // --- Helper Functions ---
    const rgbToHex = (rgb) => '#' + rgb.map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');

    // --- Core Logic ---

    // Function to extract colors from the logo
    const matchColorsFromLogo = (imageUrl) => {
        if (!autoColorCheckbox.checked) return;
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = imageUrl;
        img.onload = () => {
            try {
                const palette = colorThief.getPalette(img, 2);
                if (palette && palette.length >= 2) {
                    color1Input.value = rgbToHex(palette[0]);
                    color2Input.value = rgbToHex(palette[1]);
                    createQRCode();
                }
            } catch (e) { console.error("ColorThief error:", e); }
        };
        img.onerror = (e) => { console.error("Error loading image for color extraction:", e); }
    };

    // Main function to generate/update the QR code
    const createQRCode = () => {
        const size = Math.min(canvasContainer.offsetWidth, canvasContainer.offsetHeight);
        if (size === 0) return; // Don't render if container isn't visible

        canvasContainer.innerHTML = '';
        qrCode = new QRCodeStyling({
            width: size,
            height: size,
            type: 'svg',
            data: urlInput.value || 'https://example.com',
            image: selectedLogo,
            dotsOptions: {
                type: styleSelect.value,
                gradient: { type: 'linear', rotation: 0, colorStops: [{ offset: 0, color: color1Input.value }, { offset: 1, color: color2Input.value }] }
            },
            backgroundOptions: { color: '#ffffff' },
            imageOptions: { crossOrigin: 'anonymous', margin: 8, imageSize: 0.3, hideBackgroundDots: true },
            cornersSquareOptions: { type: 'extra-rounded', gradient: { type: 'linear', rotation: 0, colorStops: [{ offset: 0, color: color1Input.value }, { offset: 1, color: color2Input.value }] } },
            cornersDotOptions: { type: 'dot', gradient: { type: 'linear', rotation: 0, colorStops: [{ offset: 0, color: color1Input.value }, { offset: 1, color: color2Input.value }] } }
        });
        qrCode.append(canvasContainer);
    };

    // --- Event Listeners ---

    // Tab switching logic
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('tab-active', 'text-slate-500'));
            btn.classList.add('tab-active');
            tabContents.forEach(c => c.classList.add('hidden'));
            document.getElementById(`tab-content-${btn.dataset.tab}`).classList.remove('hidden');
        });
    });

    // Download button
    downloadBtn.addEventListener('click', () => {
        if (qrCode) qrCode.download({ name: 'Your QR code', extension: 'png' });
    });

    // Logo selection
    logoOptions.forEach(logo => {
        logo.addEventListener('click', (e) => {
            selectedLogo = e.target.dataset.logo;
            logoOptions.forEach(opt => opt.classList.remove('logo-selected'));
            e.target.classList.add('logo-selected');
            matchColorsFromLogo(selectedLogo);
        });
    });

    // Custom logo upload
    logoUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                selectedLogo = event.target.result;
                logoOptions.forEach(opt => opt.classList.remove('logo-selected'));
                matchColorsFromLogo(selectedLogo);
            };
            reader.readAsDataURL(file);
        }
    });

    // Auto-update on any control change
    [urlInput, styleSelect, color1Input, color2Input, autoColorCheckbox].forEach(input => {
        input.addEventListener('input', createQRCode);
    });

    // --- Responsive QR Code Sizing ---
    const resizeObserver = new ResizeObserver(() => {
        if (canvasContainer.offsetWidth > 0) {
            createQRCode();
        }
    });
    resizeObserver.observe(canvasContainer);

    // --- Initial Setup ---
    matchColorsFromLogo(selectedLogo); // Match colors for the default logo on load
});
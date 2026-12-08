const startBtn = document.getElementById('startBtn');
const retakeBtn = document.getElementById('retakeBtn');
const modeSelect = document.getElementById('modeSelect');
const modePickerBtn = document.getElementById('modePickerBtn');
const modeMenu = document.getElementById('modeMenu');
const modeOptions = document.querySelectorAll('#modeMenu .mode-option');
const timerSelect = document.getElementById('timerSelect');
const timerPickerBtn = document.getElementById('timerPickerBtn');
const timerMenu = document.getElementById('timerMenu');
const timerOptions = document.querySelectorAll('.timer-option');
const modePickerLabel = modePickerBtn.querySelector('.picker-label');
const timerPickerLabel = timerPickerBtn.querySelector('.picker-label');
const videoFeed = document.getElementById('videoFeed');
const opencvFeed = document.getElementById('opencvFeed');
const countdownEl = document.getElementById('countdown');
const flashEl = document.getElementById('flash');
const statusText = document.getElementById('statusText');
const controls = document.querySelector('.controls');
const boothMonitor = document.querySelector('.booth-monitor');
const reviewContainer = document.getElementById('reviewContainer');
const reviewBadge = document.getElementById('reviewBadge');
const reviewGrid = document.getElementById('reviewGrid');
const retakeAllBtn = document.getElementById('retakeAllBtn');
const continueToFramesBtn = document.getElementById('continueToFramesBtn');
const resultContainer = document.getElementById('resultContainer');
const resultImage = document.getElementById('resultImage');
const downloadBtn = document.getElementById('downloadBtn');
const customFrameInput = document.getElementById('customFrameInput');
const applyFrameBtn = document.getElementById('applyFrameBtn');
const framePreview = document.getElementById('framePreview');
const folderFrames = document.getElementById('folderFrames');
const framePickerLabel = document.getElementById('framePickerLabel');
const captureCanvas = document.getElementById('captureCanvas');
const enterBoothBtn = document.getElementById('enterBoothBtn');
const backToHomeBtn = document.getElementById('backToHomeBtn');
const boothApp = document.getElementById('boothApp');
const navLinks = document.querySelectorAll('.nav-link');
const navToggle = document.getElementById('navToggle');
const siteNav = document.getElementById('siteNav');
const infoPanels = document.querySelectorAll('[data-panel-content]');
const musicAudio = document.getElementById('musicAudio');
const musicPicker = document.querySelector('.music-picker');
const musicPickerBtn = document.getElementById('musicPickerBtn');
const musicPickerLabel = document.getElementById('musicPickerLabel');
const songList = document.getElementById('songList');
const musicStatus = document.getElementById('musicStatus');
const cameraHelp = document.getElementById('cameraHelp');
const sourceGroup = document.querySelector('.source-group');
const sourceCameraBtn = document.getElementById('sourceCameraBtn');
const sourceUploadBtn = document.getElementById('sourceUploadBtn');
const photoUploadInput = document.getElementById('photoUploadInput');
const shareBtn = document.getElementById('shareBtn');
const adjustContainer = document.getElementById('adjustContainer');
const adjustTitle = document.getElementById('adjustTitle');
const adjustCanvas = document.getElementById('adjustCanvas');
const adjustZoom = document.getElementById('adjustZoom');
const adjustZoomInBtn = document.getElementById('adjustZoomInBtn');
const adjustZoomOutBtn = document.getElementById('adjustZoomOutBtn');
const adjustResetBtn = document.getElementById('adjustResetBtn');
const adjustCancelBtn = document.getElementById('adjustCancelBtn');
const adjustDoneBtn = document.getElementById('adjustDoneBtn');
const isLocalHost = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
const isStaticMode = document.body.dataset.mode === 'static' && !isLocalHost;
const songs = [
    { title: 'OTHERSIDE', source: 'diy_photoboth/static/music/Otherside.mp3' },
    { title: 'THIEF THEME', source: 'diy_photoboth/static/music/Thief Theme.mp3' },
    { title: 'WARD', source: 'diy_photoboth/static/music/Ward.mp3' }
];
const menuTriggers = [
    { trigger: musicPickerBtn, menu: songList },
    { trigger: modePickerBtn, menu: modeMenu },
    { trigger: timerPickerBtn, menu: timerMenu }
];
let currentSongIndex = 0;
let cameraStream = null;
let capturedFrames = [];
let collageImageUrl = '';
let customFrameUrl = '';
let isCapturing = false;
let musicIsOff = true;
let musicAutoplayPending = true;
let retakeIndex = null;
let photoSource = 'camera';
let uploadReplaceIndex = null;
const allowedPhotoTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxPhotoBytes = 10 * 1024 * 1024;

function updateSongButtons() {
    songList.querySelectorAll('.song-option[data-song-index]').forEach(button => {
        const isCurrent = !musicIsOff && Number(button.dataset.songIndex) === currentSongIndex;
        button.classList.toggle('selected', isCurrent);
        button.setAttribute('aria-selected', String(isCurrent));
        button.setAttribute('aria-current', isCurrent ? 'true' : 'false');
    });
}

function closeMenu(trigger, menu, restoreFocus = false) {
    menu.classList.add('hidden');
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) {
        trigger.focus();
    }
}

function setOptionSelected(options, selectedOption) {
    options.forEach(option => {
        option.setAttribute('aria-selected', String(option === selectedOption));
    });
}

function selectSong(index, shouldPlay = false) {
    currentSongIndex = (index + songs.length) % songs.length;
    const song = songs[currentSongIndex];
    musicIsOff = false;
    musicAudio.src = song.source;
    musicAudio.load();
    musicPickerLabel.innerText = song.title;
    musicStatus.innerText = `${song.title} // READY`;
    offButton.setAttribute('aria-selected', 'false');
    updateSongButtons();
    if (shouldPlay) {
        playSelectedSong();
    }
}

async function playSelectedSong() {
    try {
        await musicAudio.play();
        musicAutoplayPending = false;
        musicStatus.innerText = `${songs[currentSongIndex].title} // PLAYING`;
    } catch (error) {
        musicStatus.innerText = `${songs[currentSongIndex].title} // CLICK TO PLAY`;
    }
}

function turnMusicOff() {
    musicAudio.pause();
    musicAudio.removeAttribute('src');
    musicAudio.load();
    musicIsOff = true;
    musicAutoplayPending = false;
    musicPickerLabel.innerText = 'MUSIC OFF';
    musicStatus.innerText = 'MUSIC OFF';
    offButton.setAttribute('aria-selected', 'true');
    updateSongButtons();
}

const offButton = document.createElement('button');
offButton.className = 'song-option';
offButton.type = 'button';
offButton.role = 'option';
offButton.setAttribute('aria-selected', 'true');
offButton.innerText = 'MUSIC OFF';
offButton.addEventListener('click', () => {
    turnMusicOff();
    closeMenu(musicPickerBtn, songList, true);
});
songList.appendChild(offButton);

songs.forEach((song, index) => {
    const button = document.createElement('button');
    button.className = 'song-option';
    button.type = 'button';
    button.role = 'option';
    button.dataset.songIndex = String(index);
    button.innerText = `${index + 1}. ${song.title}`;
    button.addEventListener('click', () => {
        musicAutoplayPending = false;
        selectSong(index, true);
        closeMenu(musicPickerBtn, songList, true);
    });
    songList.appendChild(button);
});
musicPickerBtn.addEventListener('click', () => {
    const isOpen = !songList.classList.contains('hidden');
    songList.classList.toggle('hidden', isOpen);
    musicPickerBtn.setAttribute('aria-expanded', String(!isOpen));
});

document.addEventListener('click', event => {
    if (!event.target.closest('.music-picker')) {
        closeMenu(musicPickerBtn, songList);
    }
});

musicAudio.addEventListener('ended', () => {
    const nextSong = (currentSongIndex + 1) % songs.length;
    selectSong(nextSong, true);
});

function resumeDefaultMusic() {
    if (musicAutoplayPending && !musicIsOff && musicAudio.paused) {
        playSelectedSong();
    }
}

selectSong(0);
playSelectedSong();
window.addEventListener('pointerdown', resumeDefaultMusic);
window.addEventListener('keydown', resumeDefaultMusic);

async function loadFolderFrames(mode) {
    folderFrames.innerHTML = '';
    const manifestUrl = 'diy_photoboth/frames/frames.json';
    const response = await fetch(isStaticMode ? manifestUrl : `/frame-library/${mode}`);
    const data = await response.json();
    const result = isStaticMode ? { frames: data[mode] || [] } : data;
    const oldFilters = document.getElementById('frameFilters'); if (oldFilters) { oldFilters.remove(); }
    const categories = [...new Set(result.frames.map(item => item.category).filter(Boolean))];
    if (categories.length > 1) { const filters = document.createElement('div'); filters.id = 'frameFilters'; filters.className = 'frame-filters'; filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', 'Frame categories'); ['ALL', ...categories].forEach(name => { const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'pixel-btn frame-filter-btn'; chip.innerText = name.toUpperCase(); chip.setAttribute('aria-pressed', String(name === 'ALL')); chip.addEventListener('click', () => { filters.querySelectorAll('.frame-filter-btn').forEach(other => other.setAttribute('aria-pressed', String(other === chip))); folderFrames.querySelectorAll('.folder-frame-option').forEach(option => option.classList.toggle('hidden', name !== 'ALL' && option.dataset.category !== name)); }); filters.appendChild(chip); }); folderFrames.before(filters); }
    result.frames.forEach(frame => {
        const button = document.createElement('button');
        button.className = 'pixel-btn folder-frame-option';
        button.type = 'button';
        button.dataset.category = frame.category || ''; const thumb = document.createElement('img'); thumb.src = frame.url; thumb.alt = ''; thumb.loading = 'lazy'; thumb.className = 'frame-thumb'; const caption = document.createElement('span'); caption.innerText = frame.name.replace(/\.[^.]+$/, ''); button.append(thumb, caption);
        button.addEventListener('click', async () => {
            try {
                await renderTemplate(frame.url);
                framePickerLabel.innerText = frame.name.replace(/\.[^.]+$/, '').toUpperCase();
                statusText.innerText = `FRAME ${frame.name} APPLIED!`;
            } catch (error) {
                statusText.innerText = `ERROR: ${error.message}`;
            }
        });
        folderFrames.appendChild(button);
    });
}

function setModeDisabled(disabled) {
    modeSelect.disabled = disabled;
    modePickerBtn.disabled = disabled;
    timerSelect.disabled = disabled;
    timerPickerBtn.disabled = disabled;
}

modePickerBtn.addEventListener('click', () => {
    const isOpen = !modeMenu.classList.contains('hidden');
    modeMenu.classList.toggle('hidden', isOpen);
    modePickerBtn.setAttribute('aria-expanded', String(!isOpen));
});

modeOptions.forEach(option => {
    option.addEventListener('click', () => {
        modeSelect.value = option.dataset.value;
        modePickerLabel.innerText = option.innerText;
        setOptionSelected(modeOptions, option);
        closeMenu(modePickerBtn, modeMenu, true);
    });
});

timerPickerBtn.addEventListener('click', () => {
    const isOpen = !timerMenu.classList.contains('hidden');
    timerMenu.classList.toggle('hidden', isOpen);
    timerPickerBtn.setAttribute('aria-expanded', String(!isOpen));
});

timerOptions.forEach(option => {
    option.addEventListener('click', () => {
        timerSelect.value = option.dataset.value;
        timerPickerLabel.innerText = option.innerText;
        setOptionSelected(timerOptions, option);
        closeMenu(timerPickerBtn, timerMenu, true);
    });
});

document.addEventListener('click', event => {
    if (!event.target.closest('.mode-picker')) {
        closeMenu(modePickerBtn, modeMenu);
        closeMenu(timerPickerBtn, timerMenu);
    }
});

document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') {
        return;
    }
    menuTriggers.forEach(({ trigger, menu }) => {
        if (!menu.classList.contains('hidden')) {
            closeMenu(trigger, menu, true);
        }
    });
});

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function loadImage(source) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('The frame file could not be read.'));
        image.src = source;
    });
}

async function renderTemplate(frameSource = '') {
    const photo = await loadImage(collageImageUrl);
    const frame = frameSource ? await loadImage(frameSource) : null;
    const canvas = document.createElement('canvas');
    canvas.width = photo.naturalWidth || photo.width;
    canvas.height = photo.naturalHeight || photo.height;
    const context = canvas.getContext('2d');
    context.drawImage(photo, 0, 0, canvas.width, canvas.height);
    if (frame) {
        context.drawImage(frame, 0, 0, canvas.width, canvas.height);
    }
    const imageUrl = canvas.toDataURL('image/jpeg', 0.95);
    resultImage.src = imageUrl;
    downloadBtn.href = imageUrl;
}

async function runCountdown(seconds) {
    countdownEl.classList.remove('hidden');
    for (let i = seconds; i > 0; i--) {
        countdownEl.innerText = i;
        await sleep(1000);
    }
    countdownEl.innerText = '';
    countdownEl.classList.add('hidden');
}

function triggerFlash() {
    flashEl.classList.remove('flash-anim');
    void flashEl.offsetWidth;
    flashEl.classList.add('flash-anim');
}

function prepareSingleRetake(index) {
    retakeIndex = index;
    reviewContainer.classList.add('hidden');
    resultContainer.classList.add('hidden');
    controls.classList.remove('hidden');
    boothMonitor.classList.remove('hidden');
    boothApp.classList.remove('review-active');
    startBtn.innerText = `RETAKE PHOTO #${String(index + 1).padStart(2, '0')}`;
    statusText.innerText = `READY TO RETAKE PHOTO #${String(index + 1).padStart(2, '0')}. PRESS THE BUTTON WHEN READY.`;
    startBtn.focus();
}

async function capturePhoto(index) {
    const mode = parseInt(modeSelect.value);
    const timer = parseInt(timerSelect.value);
    statusText.innerText = `RETAKING PHOTO ${index + 1}/${mode}...`;
    await runCountdown(timer);

    if (isStaticMode) {
        capturedFrames[index] = captureStaticFrame(false);
    } else {
        const captureResponse = await fetch(`/retake/${index}`, { method: 'POST' });
        if (!captureResponse.ok) {
            const result = await captureResponse.json();
            throw new Error(result.message || 'The camera is not ready.');
        }

    }
    triggerFlash();
    statusText.innerText = `PHOTO ${index + 1} UPDATED!`;
}

async function getReviewImages() {
    if (isStaticMode) {
        return capturedFrames;
    }
    const response = await fetch('/captured-preview');
    const result = await response.json();
    if (!response.ok || !Array.isArray(result.frames)) {
        throw new Error('The captured photos could not be loaded.');
    }
    return result.frames;
}

async function showReview(mode) {
    const images = await getReviewImages();
    if (images.length !== mode) {
        throw new Error('The number of captured photos does not match the selected mode.');
    }
    reviewBadge.innerText = `✓ ${mode} PHOTOS CAPTURED`;
    reviewGrid.innerHTML = '';
    images.forEach((source, index) => {
        const card = document.createElement('article');
        card.className = 'review-card';
        const label = document.createElement('span');
        label.className = 'shot-label';
        label.innerText = `SHOT #${String(index + 1).padStart(2, '0')}`;
        const image = document.createElement('img');
        image.src = source;
        image.alt = `Captured photo ${index + 1}`;
        const retakeButton = document.createElement('button');
        retakeButton.className = 'pixel-btn retake-one-btn';
        retakeButton.type = 'button';
        retakeButton.innerText = '↻ RETAKE THIS PHOTO';
        retakeButton.addEventListener('click', () => {
            if (isCapturing) {
                return;
            }
            if (isStaticMode && photoSource === 'upload') {
                openUploadPicker(index);
                return;
            }
            prepareSingleRetake(index);
        });
        card.append(label, image, retakeButton);
        if (isStaticMode) {
            const adjustButton = document.createElement('button');
            adjustButton.className = 'pixel-btn adjust-one-btn';
            adjustButton.type = 'button';
            adjustButton.innerText = 'ADJUST THIS PHOTO';
            adjustButton.addEventListener('click', () => {
                if (!isCapturing) {
                    openAdjust(index);
                }
            });
            card.appendChild(adjustButton);
        }
        reviewGrid.appendChild(card);
    });
    controls.classList.add('hidden');
    boothMonitor.classList.add('hidden');
    resultContainer.classList.add('hidden');
    boothApp.classList.add('review-active');
    reviewContainer.classList.remove('hidden');
    statusText.innerText = 'REVIEW COMPLETE. CHOOSE YOUR BEST SHOTS!';
}

async function generateCollage() {
    const mode = parseInt(modeSelect.value);
    statusText.innerText = 'PROCESSING 8-BIT DATA... LOADING...';
    let imageUrl;
    if (isStaticMode) {
        imageUrl = await generateStaticCollage(mode);
    } else {
        const generateResponse = await fetch(`/generate/${mode}`, { method: 'POST' });
        const result = await generateResponse.json();
        if (!generateResponse.ok || result.status !== 'success') {
            throw new Error(result.message || 'The collage could not be created.');
        }
        imageUrl = result.image_url;
    }
    resultImage.src = imageUrl;
    downloadBtn.href = imageUrl;
    collageImageUrl = imageUrl;
    await loadFolderFrames(mode);
    reviewContainer.classList.add('hidden');
    boothApp.classList.remove('review-active');
    resultContainer.classList.remove('hidden');
    statusText.innerText = 'COLLAGE READY! VERY RETRO!';
}

async function startCamera() {
    if (!isStaticMode) {
        cameraHelp.innerText = 'LOCAL CAMERA MODE: OPEN CV IS READING THE CAMERA. KEEP THIS PAGE OPEN WHILE CAPTURING.';
        opencvFeed.src = `/video_feed?time=${Date.now()}`;
        opencvFeed.onerror = () => {
            statusText.innerText = 'ERROR: OpenCV camera stream is unavailable.';
        };
        opencvFeed.classList.remove('hidden');
        videoFeed.classList.add('hidden');
        return;
    }

    cameraHelp.innerText = 'CAMERA ACCESS REQUIRES HTTPS OR LOCALHOST. ALLOW CAMERA PERMISSION WHEN PROMPTED.';
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        throw new Error('The camera requires HTTPS or localhost.');
    }

    const cameraConstraints = {
        video: {
            width: { ideal: 1280 },
            height: { ideal: 720 }
        },
        audio: false
    };

    try {
        cameraStream = await navigator.mediaDevices.getUserMedia(cameraConstraints);
    } catch (error) {
        if (error.name !== 'OverconstrainedError' && error.name !== 'NotFoundError') {
            throw new Error('Camera access was denied or the camera is already in use.');
        }
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }

    videoFeed.srcObject = cameraStream;
    videoFeed.classList.remove('hidden');
    opencvFeed.classList.add('hidden');
    videoFeed.setAttribute('playsinline', '');
    await new Promise(resolve => {
        if (videoFeed.readyState >= 1) {
            resolve();
        } else {
            videoFeed.addEventListener('loadedmetadata', resolve, { once: true });
        }
    });
    await videoFeed.play();
}

function stopCamera() {
    cameraStream?.getTracks().forEach(track => track.stop());
    cameraStream = null;
    videoFeed.srcObject = null;
    opencvFeed.removeAttribute('src');
    opencvFeed.classList.add('hidden');
}

function captureStaticFrame(append = true) {
    const context = captureCanvas.getContext('2d');
    const sourceWidth = videoFeed.videoWidth || captureCanvas.width;
    const sourceHeight = videoFeed.videoHeight || captureCanvas.height;
    const sourceRatio = sourceWidth / sourceHeight;
    const targetRatio = captureCanvas.width / captureCanvas.height;
    let cropWidth = sourceWidth;
    let cropHeight = sourceHeight;
    let cropX = 0;
    let cropY = 0;

    if (sourceRatio > targetRatio) {
        cropWidth = sourceHeight * targetRatio;
        cropX = (sourceWidth - cropWidth) / 2;
    } else if (sourceRatio < targetRatio) {
        cropHeight = sourceWidth / targetRatio;
        cropY = (sourceHeight - cropHeight) / 2;
    }

    context.save();
    context.translate(captureCanvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(
        videoFeed,
        cropX,
        cropY,
        cropWidth,
        cropHeight,
        0,
        0,
        captureCanvas.width,
        captureCanvas.height
    );
    context.restore();
    const frame = captureCanvas.toDataURL('image/jpeg', 0.9);
    if (append) {
        capturedFrames.push(frame);
    }
    return frame;
}

async function generateStaticCollage(mode) {
    const columns = 2;
    const rows = Math.ceil(mode / columns);
    const collageCanvas = document.createElement('canvas');
    collageCanvas.width = captureCanvas.width * columns;
    collageCanvas.height = captureCanvas.height * rows;
    const context = collageCanvas.getContext('2d');

    context.fillStyle = '#000';
    context.fillRect(0, 0, collageCanvas.width, collageCanvas.height);
    await Promise.all(capturedFrames.map((source, index) => new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
            const x = (index % columns) * captureCanvas.width;
            const y = Math.floor(index / columns) * captureCanvas.height;
            context.drawImage(image, x, y, captureCanvas.width, captureCanvas.height);
            resolve();
        };
        image.onerror = reject;
        image.src = source;
    })));

    return collageCanvas.toDataURL('image/jpeg', 0.92);
}

function setPhotoSource(source) {
    photoSource = source;
    sourceCameraBtn.setAttribute('aria-pressed', String(source === 'camera'));
    sourceUploadBtn.setAttribute('aria-pressed', String(source === 'upload'));
}

function openUploadPicker(replaceIndex) {
    uploadReplaceIndex = replaceIndex;
    photoUploadInput.multiple = replaceIndex === null;
    photoUploadInput.value = '';
    photoUploadInput.click();
}

function photoFileToFrame(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = captureCanvas.width;
            canvas.height = captureCanvas.height;
            const targetRatio = canvas.width / canvas.height;
            const sourceRatio = image.naturalWidth / image.naturalHeight;
            let cropWidth = image.naturalWidth;
            let cropHeight = image.naturalHeight;
            let cropX = 0;
            let cropY = 0;
            if (sourceRatio > targetRatio) {
                cropWidth = image.naturalHeight * targetRatio;
                cropX = (image.naturalWidth - cropWidth) / 2;
            } else if (sourceRatio < targetRatio) {
                cropHeight = image.naturalWidth / targetRatio;
                cropY = (image.naturalHeight - cropHeight) / 2;
            }
            canvas.getContext('2d').drawImage(image, cropX, cropY, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            resolve(canvas.toDataURL('image/jpeg', 0.9));
        };
        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error(`The photo ${file.name} could not be read.`));
        };
        image.src = url;
    });
}

if (!isStaticMode) {
    sourceGroup.classList.add('hidden');
}

sourceCameraBtn.addEventListener('click', () => {
    setPhotoSource('camera');
    statusText.innerText = 'CAMERA MODE. PRESS START PHOTO.';
});

sourceUploadBtn.addEventListener('click', () => {
    setPhotoSource('upload');
    statusText.innerText = `CHOOSE ${parseInt(modeSelect.value)} PHOTOS FROM YOUR DEVICE.`;
    openUploadPicker(null);
});

photoUploadInput.addEventListener('change', async () => {
    const files = Array.from(photoUploadInput.files);
    const replaceIndex = uploadReplaceIndex;
    uploadReplaceIndex = null;
    if (!files.length || isCapturing) {
        return;
    }
    const mode = parseInt(modeSelect.value);
    isCapturing = true;
    try {
        const expected = replaceIndex === null ? mode : 1;
        if (files.length !== expected) {
            throw new Error(`Choose exactly ${expected} photo(s).`);
        }
        files.forEach(file => {
            if (!allowedPhotoTypes.includes(file.type)) {
                throw new Error(`${file.name} is not a JPG, PNG, or WEBP photo.`);
            }
            if (file.size > maxPhotoBytes) {
                throw new Error(`${file.name} is larger than 10 MB.`);
            }
        });
        const frames = await Promise.all(files.map(photoFileToFrame));
        if (replaceIndex === null) {
            capturedFrames = frames;
        } else {
            capturedFrames[replaceIndex] = frames[0];
        }
        await showReview(mode);
    } catch (error) {
        statusText.innerText = `ERROR: ${error.message}`;
    } finally {
        isCapturing = false;
    }
});

const adjustOriginals = new Map();
const adjustState = { index: null, image: null, zoom: 1, cx: 0, cy: 0, dragging: false, lastX: 0, lastY: 0 };

function clampAdjust() {
    const image = adjustState.image;
    const halfW = image.naturalWidth / adjustState.zoom / 2;
    const halfH = image.naturalHeight / adjustState.zoom / 2;
    adjustState.cx = Math.min(image.naturalWidth - halfW, Math.max(halfW, adjustState.cx));
    adjustState.cy = Math.min(image.naturalHeight - halfH, Math.max(halfH, adjustState.cy));
}

function drawAdjust() {
    if (!adjustState.image) {
        return;
    }
    clampAdjust();
    const image = adjustState.image;
    const srcW = image.naturalWidth / adjustState.zoom;
    const srcH = image.naturalHeight / adjustState.zoom;
    const context = adjustCanvas.getContext('2d');
    context.clearRect(0, 0, adjustCanvas.width, adjustCanvas.height);
    context.drawImage(image, adjustState.cx - srcW / 2, adjustState.cy - srcH / 2, srcW, srcH, 0, 0, adjustCanvas.width, adjustCanvas.height);
}

function resetAdjustView() {
    adjustState.zoom = 1;
    adjustState.cx = adjustState.image.naturalWidth / 2;
    adjustState.cy = adjustState.image.naturalHeight / 2;
    adjustZoom.value = '100';
    drawAdjust();
}

function setAdjustZoom(percent) {
    const value = Math.min(300, Math.max(100, percent));
    adjustState.zoom = value / 100;
    adjustZoom.value = String(value);
    drawAdjust();
}

async function openAdjust(index) {
    try {
        const current = capturedFrames[index];
        const source = adjustOriginals.get(current) || current;
        adjustState.image = await loadImage(source);
        adjustState.index = index;
        adjustState.source = source;
        adjustTitle.innerText = `ADJUST PHOTO #${String(index + 1).padStart(2, '0')}`;
        reviewContainer.classList.add('hidden');
        adjustContainer.classList.remove('hidden');
        resetAdjustView();
        adjustCanvas.focus();
        statusText.innerText = 'DRAG THE PHOTO OR USE ARROW KEYS. THEN PRESS DONE.';
    } catch (error) {
        statusText.innerText = `ERROR: ${error.message}`;
    }
}

function closeAdjust() {
    adjustContainer.classList.add('hidden');
    adjustState.image = null;
    adjustState.index = null;
}

adjustCanvas.tabIndex = 0;
adjustCanvas.addEventListener('pointerdown', event => {
    adjustState.dragging = true;
    adjustState.lastX = event.clientX;
    adjustState.lastY = event.clientY;
    adjustCanvas.setPointerCapture(event.pointerId);
});
adjustCanvas.addEventListener('pointermove', event => {
    if (!adjustState.dragging || !adjustState.image) {
        return;
    }
    const rect = adjustCanvas.getBoundingClientRect();
    const factor = (adjustState.image.naturalWidth / adjustState.zoom) / rect.width;
    adjustState.cx -= (event.clientX - adjustState.lastX) * factor;
    adjustState.cy -= (event.clientY - adjustState.lastY) * factor;
    adjustState.lastX = event.clientX;
    adjustState.lastY = event.clientY;
    drawAdjust();
});
adjustCanvas.addEventListener('pointerup', () => { adjustState.dragging = false; });
adjustCanvas.addEventListener('pointercancel', () => { adjustState.dragging = false; });
adjustCanvas.addEventListener('keydown', event => {
    const step = 12 / adjustState.zoom;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!moves[event.key] || !adjustState.image) {
        return;
    }
    event.preventDefault();
    adjustState.cx += moves[event.key][0];
    adjustState.cy += moves[event.key][1];
    drawAdjust();
});
adjustZoom.addEventListener('input', () => setAdjustZoom(Number(adjustZoom.value)));
adjustZoomInBtn.addEventListener('click', () => setAdjustZoom(Number(adjustZoom.value) + 20));
adjustZoomOutBtn.addEventListener('click', () => setAdjustZoom(Number(adjustZoom.value) - 20));
adjustResetBtn.addEventListener('click', () => { if (adjustState.image) { resetAdjustView(); } });
adjustCancelBtn.addEventListener('click', () => {
    closeAdjust();
    reviewContainer.classList.remove('hidden');
    statusText.innerText = 'ADJUST CANCELED.';
});
adjustDoneBtn.addEventListener('click', async () => {
    if (adjustState.image === null) {
        return;
    }
    const index = adjustState.index;
    const source = adjustState.source;
    const adjusted = adjustCanvas.toDataURL('image/jpeg', 0.92);
    adjustOriginals.set(adjusted, source);
    capturedFrames[index] = adjusted;
    closeAdjust();
    try {
        await showReview(parseInt(modeSelect.value));
        statusText.innerText = `PHOTO #${String(index + 1).padStart(2, '0')} ADJUSTED!`;
    } catch (error) {
        statusText.innerText = `ERROR: ${error.message}`;
    }
});

function canShareFiles() {
    try {
        const probe = new File([''], 'photo.jpg', { type: 'image/jpeg' });
        return typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [probe] });
    } catch (error) {
        return false;
    }
}

if (canShareFiles()) {
    shareBtn.classList.remove('hidden');
}

shareBtn.addEventListener('click', async () => {
    shareBtn.disabled = true;
    try {
        const response = await fetch(resultImage.src);
        const blob = await response.blob();
        const file = new File([blob], 'pixel-photobooth.jpg', { type: blob.type || 'image/jpeg' });
        if (!navigator.canShare({ files: [file] })) {
            throw new Error('This device cannot share the photo. Use DOWNLOAD instead.');
        }
        await navigator.share({ files: [file], title: 'PIXEL CAPTURE' });
        statusText.innerText = 'PHOTO SHARED!';
    } catch (error) {
        if (error.name !== 'AbortError') {
            statusText.innerText = `ERROR: ${error.message}`;
        }
    } finally {
        shareBtn.disabled = false;
    }
});

function showPanel(panelName) {
    infoPanels.forEach(panel => {
        panel.classList.toggle('hidden', panel.dataset.panelContent !== panelName);
    });
    siteNav.classList.remove('hidden');
    siteNav.classList.remove('mobile-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.panel === panelName);
    });
    boothApp.classList.add('hidden');
}

function exitBooth() {
    backToHomeBtn.classList.add('hidden');
    stopCamera();
    retakeIndex = null;
    startBtn.innerText = 'START PHOTO';
    resultContainer.classList.add('hidden');
    reviewContainer.classList.add('hidden');
    boothApp.classList.remove('review-active');
    controls.classList.remove('hidden');
    boothMonitor.classList.remove('hidden');
    boothApp.classList.add('hidden');
    statusText.innerText = 'TAKE YOUR MOMENT! 0__0';
}

navLinks.forEach(link => {
    link.addEventListener('click', event => {
        event.preventDefault();
        if (isCapturing) {
            return;
        }
        if (!boothApp.classList.contains('hidden')) {
            exitBooth();
        }
        showPanel(link.dataset.panel);
        window.history.replaceState(null, '', `#${link.dataset.panel}`);
    });
});

navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('mobile-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
});

enterBoothBtn.addEventListener('click', async () => {
    infoPanels.forEach(panel => panel.classList.add('hidden'));
    siteNav.classList.remove('mobile-open');
    navToggle.setAttribute('aria-expanded', 'false');
    boothApp.classList.remove('hidden');
    backToHomeBtn.classList.remove('hidden');
    navLinks.forEach(link => link.classList.remove('active'));
    try {
        if (!cameraStream) {
            await startCamera();
        }
    } catch (error) {
        statusText.innerText = `ERROR: ${error.message}`;
    }
});

backToHomeBtn.addEventListener('click', () => {
    if (isCapturing) {
        return;
    }
    exitBooth();
    showPanel('home');
    window.history.replaceState(null, '', '#home');
});

const initialPanel = window.location.hash.slice(1);
if (['faq', 'privacy', 'contact'].includes(initialPanel)) {
    showPanel(initialPanel);
}

startBtn.addEventListener('click', async () => {
    const mode = parseInt(modeSelect.value);
    const timer = parseInt(timerSelect.value);
    if (isStaticMode && photoSource === 'upload') {
        openUploadPicker(null);
        return;
    }
    const selectedRetakeIndex = retakeIndex;
    isCapturing = true;
    backToHomeBtn.classList.add('hidden');
    startBtn.disabled = true;
    setModeDisabled(true);

    try {
        if (selectedRetakeIndex !== null) {
            if (isStaticMode) {
                if (!cameraStream) {
                    await startCamera();
                }
            } else if (!opencvFeed.src) {
                await startCamera();
            }
            await capturePhoto(selectedRetakeIndex);
            retakeIndex = null;
            startBtn.innerText = 'START PHOTO';
            await showReview(mode);
            return;
        }

        if (isStaticMode) {
            capturedFrames = [];
            if (!cameraStream && isStaticMode) {
                await startCamera();
            } else if (!isStaticMode && !opencvFeed.src) {
                await startCamera();
            }
        } else {
            await fetch('/reset', { method: 'POST' });
        }

        for (let i = 1; i <= mode; i++) {
            statusText.innerText = `CAPTURING PHOTO ${i}/${mode}...`;
            await runCountdown(timer);

            if (isStaticMode) {
                captureStaticFrame();
            } else {
                const captureResponse = await fetch('/capture', { method: 'POST' });
                if (!captureResponse.ok) {
                    throw new Error('The camera is not ready.');
                }
            }

            triggerFlash();
            statusText.innerText = `PHOTO ${i} SAVED!`;
            await sleep(700);
        }

        await showReview(mode);
    } catch (error) {
        statusText.innerText = `ERROR: ${error.message}`;
    } finally {
        isCapturing = false;
        startBtn.disabled = false;
        setModeDisabled(false);
    }
});

retakeBtn.addEventListener('click', async () => {
    if (isStaticMode) {
        capturedFrames = [];
    } else {
        await fetch('/reset', { method: 'POST' });
    }
    resultImage.removeAttribute('src');
    adjustOriginals.clear();
    collageImageUrl = '';
    if (customFrameUrl) {
        URL.revokeObjectURL(customFrameUrl);
    }
    customFrameUrl = '';
    framePreview.removeAttribute('src');
    framePreview.classList.add('hidden');
    customFrameInput.value = '';
    folderFrames.innerHTML = '';
    framePickerLabel.innerText = 'CHOOSE FRAME';
    retakeIndex = null;
    startBtn.innerText = 'START PHOTO';
    backToHomeBtn.classList.remove('hidden');
    controls.classList.remove('hidden');
    resultContainer.classList.add('hidden');
    reviewContainer.classList.add('hidden');
    boothApp.classList.remove('review-active');
    boothMonitor.classList.remove('hidden');
    statusText.innerText = 'TAKE YOUR MOMENT! 0__0';
});

retakeAllBtn.addEventListener('click', async () => {
    if (isCapturing) {
        return;
    }
    if (isStaticMode) {
        capturedFrames = [];
    } else {
        await fetch('/reset', { method: 'POST' });
    }
    retakeIndex = null;
    startBtn.innerText = 'START PHOTO';
    backToHomeBtn.classList.remove('hidden');
    reviewContainer.classList.add('hidden');
    boothApp.classList.remove('review-active');
    controls.classList.remove('hidden');
    boothMonitor.classList.remove('hidden');
    statusText.innerText = 'TAKE YOUR MOMENT! 0__0';
});

continueToFramesBtn.addEventListener('click', async () => {
    if (isCapturing) {
        return;
    }
    isCapturing = true;
    continueToFramesBtn.disabled = true;
    retakeAllBtn.disabled = true;
    try {
        await generateCollage();
    } catch (error) {
        statusText.innerText = `ERROR: ${error.message}`;
    } finally {
        isCapturing = false;
        continueToFramesBtn.disabled = false;
        retakeAllBtn.disabled = false;
    }
});

applyFrameBtn.addEventListener('click', async () => {
    applyFrameBtn.disabled = true;
    try {
        if (!customFrameUrl) {
            throw new Error('Choose a custom frame file first.');
        }
        await renderTemplate(customFrameUrl);
        framePickerLabel.innerText = 'CUSTOM FRAME';
        statusText.innerText = 'CUSTOM FRAME APPLIED!';
    } catch (error) {
        statusText.innerText = `ERROR: ${error.message}`;
    } finally {
        applyFrameBtn.disabled = false;
    }
});

customFrameInput.addEventListener('change', () => {
    const file = customFrameInput.files[0];
    if (!file) {
        return;
    }
    if (customFrameUrl) {
        URL.revokeObjectURL(customFrameUrl);
    }
    customFrameUrl = URL.createObjectURL(file);
    framePreview.src = customFrameUrl;
    framePreview.classList.remove('hidden');
});

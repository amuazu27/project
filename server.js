const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'submissions.json');
const UPLOAD_DIR = path.join(__dirname, 'data', 'uploads');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Ensure submissions file exists
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname)));

// Helper: read submissions
function readSubmissions() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return [];
    }
}

// Helper: write submissions
function writeSubmissions(submissions) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(submissions, null, 2));
}

// Helper: save base64 image
function saveBase64Image(base64String, filename) {
    const base64Data = base64String.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const filepath = path.join(UPLOAD_DIR, filename);
    fs.writeFileSync(filepath, buffer);
    return `/data/uploads/${filename}`;
}

// ============================================
// API ROUTES
// ============================================

// Upload card submission
app.post('/api/upload-card', (req, res) => {
    try {
        const { tier, price, cardType, frontImage, backImage, email, memberName } = req.body;

        if (!tier || !price || !cardType || !frontImage || !backImage || !email) {
            return res.status(400).json({ success: false, error: 'Missing required fields' });
        }

        const submissionId = `JN-${uuidv4().split('-')[0].toUpperCase()}`;
        const timestamp = new Date().toISOString();

        // Save images
        const frontFilename = `${submissionId}-front.jpg`;
        const backFilename = `${submissionId}-back.jpg`;
        const frontPath = saveBase64Image(frontImage, frontFilename);
        const backPath = saveBase64Image(backImage, backFilename);

        const submission = {
            id: submissionId,
            tier,
            price,
            cardType,
            email,
            memberName: memberName || 'Unknown',
            frontImage: frontPath,
            backImage: backPath,
            status: 'Pending Verification',
            timestamp,
            reviewed: false
        };

        const submissions = readSubmissions();
        submissions.push(submission);
        writeSubmissions(submissions);

        console.log(`[UPLOAD] New submission: ${submissionId} | ${tier} | ${email}`);

        res.json({ success: true, submissionId });
    } catch (err) {
        console.error('[ERROR] Upload failed:', err.message);
        res.status(500).json({ success: false, error: 'Server error during upload' });
    }
});

// Get all submissions (Admin)
app.get('/api/submissions', (req, res) => {
    try {
        const submissions = readSubmissions();
        res.json({ success: true, submissions });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Failed to read submissions' });
    }
});

// Update submission status
app.patch('/api/submissions/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes } = req.body;
        const submissions = readSubmissions();
        const index = submissions.findIndex(s => s.id === id);

        if (index === -1) {
            return res.status(404).json({ success: false, error: 'Submission not found' });
        }

        if (status) submissions[index].status = status;
        if (notes) submissions[index].notes = notes;
        submissions[index].reviewed = true;
        submissions[index].reviewedAt = new Date().toISOString();

        writeSubmissions(submissions);
        res.json({ success: true, submission: submissions[index] });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Update failed' });
    }
});

// Delete submission
app.delete('/api/submissions/:id', (req, res) => {
    try {
        const { id } = req.params;
        let submissions = readSubmissions();
        const submission = submissions.find(s => s.id === id);

        if (!submission) {
            return res.status(404).json({ success: false, error: 'Submission not found' });
        }

        // Delete image files
        try {
            const frontFile = path.join(__dirname, submission.frontImage);
            const backFile = path.join(__dirname, submission.backImage);
            if (fs.existsSync(frontFile)) fs.unlinkSync(frontFile);
            if (fs.existsSync(backFile)) fs.unlinkSync(backFile);
        } catch (e) {}

        submissions = submissions.filter(s => s.id !== id);
        writeSubmissions(submissions);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Delete failed' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', service: 'Joseph Edward Nichols Fan Club API', timestamp: new Date().toISOString() });
});

// Serve admin panel
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

// Fallback to index.html for SPA routes
app.get('*', (req, res) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/data/')) {
        return res.status(404).json({ success: false, error: 'API endpoint not found' });
    }
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`============================================`);
    console.log(`  Joseph Edward Nichols Fan Club Server`);
    console.log(`  Running on port: ${PORT}`);
    console.log(`  Admin Panel: http://localhost:${PORT}/admin`);
    console.log(`============================================`);
});

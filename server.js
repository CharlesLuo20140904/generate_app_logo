const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { generateIcons } = require('./generate-icons');

const app = express();
const port = 3000;

// Multer 设置，用于处理文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // 上传文件将存储在 'uploads' 目录
  },
  filename: function (req, file, cb) {
    // 使用原始文件名加上时间戳以避免重名
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// 提供 output 目录下的静态文件
app.use('/output', express.static(path.join(__dirname, 'output')));
// 提供 public 目录下的静态文件 (例如 index.html)
app.use(express.static(path.join(__dirname, 'public')));

// 修改 /generate 路由以处理文件上传
app.post('/generate', upload.single('icon'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: '错误：未上传任何文件。' });
  }

  const sourceFile = req.file.path;
  console.log(`收到生成图标的请求，源文件: ${sourceFile}`);

  try {
    const files = await generateIcons(sourceFile);
    console.log('图标生成成功。');
    res.json({ success: true, message: '图标生成成功！', files });
  } catch (error) {
    console.error('生成图标时发生错误:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    // 清理上传的临时文件
    fs.unlink(sourceFile, (err) => {
      if (err) {
        console.error(`删除临时文件失败: ${sourceFile}`, err);
      } else {
        console.log(`已成功删除临时文件: ${sourceFile}`);
      }
    });
  }
});

app.listen(port, () => {
  console.log(`服务器正在运行于 http://localhost:${port}`);
});

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// --- 配置 ---

// iOS 图标规格
// 包含为iPhone, iPad, 和应用商店所需的各种尺寸
const iosIcons = [
  // iPhone Notification
  { size: 20, scale: 2, idiom: 'iphone', filename: 'icon-20x20@2x.png' },
  { size: 20, scale: 3, idiom: 'iphone', filename: 'icon-20x20@3x.png' },
  // iPhone Settings
  { size: 29, scale: 1, idiom: 'iphone', filename: 'icon-29x29.png' },
  { size: 29, scale: 2, idiom: 'iphone', filename: 'icon-29x29@2x.png' },
  { size: 29, scale: 3, idiom: 'iphone', filename: 'icon-29x29@3x.png' },
  // iPhone Spotlight
  { size: 40, scale: 2, idiom: 'iphone', filename: 'icon-40x40@2x.png' },
  { size: 40, scale: 3, idiom: 'iphone', filename: 'icon-40x40@3x.png' },
  // iPhone App
  { size: 60, scale: 2, idiom: 'iphone', filename: 'icon-60x60@2x.png' },
  { size: 60, scale: 3, idiom: 'iphone', filename: 'icon-60x60@3x.png' },
  // iPad Notifications
  { size: 20, scale: 1, idiom: 'ipad', filename: 'icon-20x20.png' },
  { size: 20, scale: 2, idiom: 'ipad', filename: 'icon-20x20@2x.png' },
  // iPad Settings
  { size: 29, scale: 1, idiom: 'ipad', filename: 'icon-29x29.png' },
  { size: 29, scale: 2, idiom: 'ipad', filename: 'icon-29x29@2x.png' },
  // iPad Spotlight
  { size: 40, scale: 1, idiom: 'ipad', filename: 'icon-40x40.png' },
  { size: 40, scale: 2, idiom: 'ipad', filename: 'icon-40x40@2x.png' },
  // iPad App
  { size: 76, scale: 1, idiom: 'ipad', filename: 'icon-76x76.png' },
  { size: 76, scale: 2, idiom: 'ipad', filename: 'icon-76x76@2x.png' },
  // iPad Pro App
  { size: 83.5, scale: 2, idiom: 'ipad', filename: 'icon-83.5x83.5@2x.png' },
  // iOS App Store
  { size: 1024, scale: 1, idiom: 'ios-marketing', filename: 'icon-1024x1024.png' }
];

// Android 图标规格
const androidIcons = [
  { size: 48, directory: 'mipmap-mdpi' },
  { size: 72, directory: 'mipmap-hdpi' },
  { size: 96, directory: 'mipmap-xhdpi' },
  { size: 144, directory: 'mipmap-xxhdpi' },
  { size: 192, directory: 'mipmap-xxxhdpi' },
  // Google Play Store
  { size: 512, directory: 'play-store' }
];

// --- 核心逻辑 ---

async function generateIcons(sourceFile = 'logo.svg') {
  if (!fs.existsSync(sourceFile)) {
    console.error(`错误: 源文件不存在 "${sourceFile}"`);
    throw new Error(`源文件不存在: ${sourceFile}`);
  }

  const outputDir = path.join(process.cwd(), 'output');
  if (fs.existsSync(outputDir)) {
    fs.rmSync(outputDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outputDir, { recursive: true });

  console.log('开始生成 iOS 图标...');
  await generateIosIcons(sourceFile, outputDir);

  console.log('\n开始生成 Android 图标...');
  await generateAndroidIcons(sourceFile, outputDir);

  console.log(`\n✅ 图标生成完毕！请查看 "${outputDir}" 目录。`);
  
  // 返回生成文件的列表用于前端展示
  const generatedFiles = [];
  const iosDir = path.join(outputDir, 'ios', 'AppIcon.appiconset');
  fs.readdirSync(iosDir).forEach(file => generatedFiles.push(`ios/AppIcon.appiconset/${file}`));
  
  const androidDir = path.join(outputDir, 'android');
  fs.readdirSync(androidDir, { withFileTypes: true }).forEach(dirent => {
    if (dirent.isDirectory()) {
      fs.readdirSync(path.join(androidDir, dirent.name)).forEach(file => {
        generatedFiles.push(`android/${dirent.name}/${file}`);
      });
    }
  });
  return generatedFiles;
}

async function generateIosIcons(sourceFile, outputDir) {
  const iosOutputDir = path.join(outputDir, 'ios', 'AppIcon.appiconset');
  fs.mkdirSync(iosOutputDir, { recursive: true });

  const contentsJson = {
    images: [],
    info: {
      version: 1,
      author: 'xcode'
    }
  };

  for (const icon of iosIcons) {
    const sizeInPixels = icon.size * icon.scale;
    const iconPath = path.join(iosOutputDir, icon.filename);
    
    await sharp(sourceFile)
      .resize(sizeInPixels, sizeInPixels)
      .toFile(iconPath);

    console.log(`  -> 已生成 ${icon.filename} (${sizeInPixels}x${sizeInPixels})`);

    contentsJson.images.push({
      size: `${icon.size}x${icon.size}`,
      idiom: icon.idiom,
      filename: icon.filename,
      scale: `${icon.scale}x`
    });
  }

  const contentsJsonPath = path.join(iosOutputDir, 'Contents.json');
  fs.writeFileSync(contentsJsonPath, JSON.stringify(contentsJson, null, 2));
  console.log('  -> 已生成 Contents.json');
}

async function generateAndroidIcons(sourceFile, outputDir) {
  const androidOutputDir = path.join(outputDir, 'android');
  fs.mkdirSync(androidOutputDir, { recursive: true });

  for (const icon of androidIcons) {
    const iconDir = path.join(androidOutputDir, icon.directory);
    fs.mkdirSync(iconDir, { recursive: true });

    const iconPath = path.join(iconDir, 'ic_launcher.png');
    
    await sharp(sourceFile)
      .resize(icon.size, icon.size)
      .toFile(iconPath);
      
    console.log(`  -> 已生成 ${icon.directory}/ic_launcher.png (${icon.size}x${icon.size})`);
  }
}

// --- 导出模块 ---
module.exports = { generateIcons };

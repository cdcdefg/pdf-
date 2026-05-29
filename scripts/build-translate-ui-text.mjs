/**
 * Builds src/js/i18n/ui-text-map.generated.ts from extracted UI strings + manual zh map.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const manual = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'ui-text-map.json'), 'utf8')
).map;

const extracted = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'extracted-ui-strings.json'), 'utf8')
);

function clean(s) {
  return String(s)
    .replace(/^'+|'+$/g, '')
    .replace(/^"+|"+$/g, '')
    .trim();
}

const EXTRA_MESSAGES = {
  'Converting multiple PDFs to PDF/A...': '正在批量转换为 PDF/A…',
  'Converting multiple RTF files to PDF...': '正在批量转换 RTF 文件…',
  'Creating PDF from JPGs...': '正在从 JPG 创建 PDF…',
  'Creating PDF from SVG files...': '正在从 SVG 创建 PDF…',
  'Creating separate PDFs for each range...': '正在按范围创建多个 PDF…',
  'Extracting text from multiple files...': '正在从多个文件提取文本…',
  'Generating ZIP file...': '正在生成 ZIP 文件…',
  'Processing images...': '正在处理图片…',
  'Add at least one node to run the workflow.': '请至少添加一个节点后再运行工作流。',
  'All files repaired successfully!': '所有文件修复成功！',
  'An error occurred during cropping.': '裁剪时发生错误。',
  'An error occurred while combining pages.': '合并页面时发生错误。',
  'An error occurred while creating the N-Up PDF.': '创建 N-Up PDF 时发生错误。',
  'An error occurred while creating the booklet.': '创建册子时发生错误。',
  'An error occurred while dividing the PDF.': '分割 PDF 时发生错误。',
  'An error occurred while standardizing pages.': '标准化页面时发生错误。',
  'An error occurred while trying to remove metadata.': '移除元数据时发生错误。',
  'An owner password is required when setting permissions':
    '设置权限时需要所有者密码。',
  'An unexpected error occurred during the repair process.': '修复过程中发生意外错误。',
  'An unexpected error occurred in the merge worker.': '合并时发生意外错误。',
  'Annotations removed successfully!': '注释已成功移除！',
  'Attachments updated successfully!': '附件更新成功！',
  'Background color changed successfully!': '背景色更改成功！',
  'Cannot access viewer controls. Please use the Download button in the PDF viewer toolbar above.':
    '无法访问查看器控件，请使用上方 PDF 查看器工具栏中的下载按钮。',
  'Color adjustments applied successfully!': '颜色调整已应用！',
  'Colors inverted successfully!': '颜色反转成功！',
  'Could not add page numbers.': '无法添加页码。',
  'Could not apply rotations.': '无法应用旋转。',
  'Could not change text color.': '无法更改文字颜色。',
  'Could not create ZIP archive.': '无法创建 ZIP 压缩包。',
  'Could not detect blank pages.': '无法检测空白页。',
  'Could not export the signed PDF. Please try again.': '无法导出已签名 PDF，请重试。',
  'Could not fully analyze the PDF. It may be corrupted or have an unusual structure.':
    '无法完整分析 PDF，文件可能已损坏或结构异常。',
  'Could not invert PDF colors.': '无法反转 PDF 颜色。',
  'Could not load PDF. It may be corrupt or password-protected.':
    '无法加载 PDF，文件可能已损坏或受密码保护。',
  'Could not load PDF. The file may be invalid, corrupted, or password-protected.':
    '无法加载 PDF，文件可能无效、已损坏或受密码保护。',
  'Could not load the PDF engine. Please refresh the page and try again.':
    '无法加载 PDF 引擎，请刷新页面后重试。',
  'Could not remove annotations.': '无法移除注释。',
  'Could not remove blank pages.': '无法移除空白页。',
  'Could not reverse the PDF pages. Please check that your files are valid PDFs.':
    '无法反转页面顺序，请确认文件为有效 PDF。',
  'Could not update metadata. Please check that date formats are correct.':
    '无法更新元数据，请检查日期格式是否正确。',
  'Crop complete! Your download has started.': '裁剪完成，已开始下载。',
  'Failed to add child layer': '添加子图层失败',
  'Failed to apply Bates numbers.': '应用 Bates 编号失败。',
  'Failed to apply color adjustments. The file might be corrupted.':
    '应用颜色调整失败，文件可能已损坏。',
  'Failed to apply redactions.': '应用涂黑失败。',
  'Failed to apply scanner effect. The file might be corrupted.':
    '应用扫描效果失败，文件可能已损坏。',
  'Failed to convert BMP to PDF. One of the files may be invalid.':
    'BMP 转 PDF 失败，某个文件可能无效。',
  'Failed to convert HEIC to PDF. One of the files may be invalid.':
    'HEIC 转 PDF 失败，某个文件可能无效。',
  'Failed to convert PDF to greyscale. The file might be corrupted.':
    'PDF 转灰度失败，文件可能已损坏。',
  'Failed to convert PDF. It may be image-based or corrupted.':
    'PDF 转换失败，可能为扫描件或文件已损坏。',
  'Failed to convert TIFF to PDF. One of the files may be invalid.':
    'TIFF 转 PDF 失败，某个文件可能无效。',
  'Failed to copy metadata to clipboard.': '复制元数据到剪贴板失败。',
  'Failed to delete layer': '删除图层失败',
  'Failed to edit attachments.': '编辑附件失败。',
  'Failed to extract pages.': '提取页面失败。',
  'Failed to generate PDF.': '生成 PDF 失败。',
  'Failed to load PDF form viewer.': '加载 PDF 表单查看器失败。',
  'Failed to load attachments from PDF.': '从 PDF 加载附件失败。',
  'Failed to load template.': '加载模板失败。',
  'Failed to merge PDFs. Please check that all files are valid and not password-protected.':
    '合并 PDF 失败，请确认所有文件有效且未加密。',
  'Failed to parse the certificate file.': '解析证书文件失败。',
  'Failed to render page previews': '渲染页面预览失败',
  'Failed to render page previews.': '渲染页面预览失败。',
  'Failed to render page thumbnails': '渲染页面缩略图失败',
  'Failed to save changes.': '保存更改失败。',
  'Failed to save the new PDF. Check console for details.':
    '保存新 PDF 失败，请查看控制台详情。',
  'Failed to toggle layer visibility': '切换图层可见性失败',
  'Failed to validate signatures. The file may be corrupted.':
    '验证签名失败，文件可能已损坏。',
  'Header & Footer added successfully!': '页眉页脚添加成功！',
  'Layer not found': '未找到图层',
  'Metadata copied to clipboard as JSON.': '元数据已以 JSON 格式复制到剪贴板。',
  'Metadata removed successfully!': '元数据已成功移除！',
  'Metadata updated successfully!': '元数据更新成功！',
  'N-Up PDF created successfully!': 'N-Up PDF 创建成功！',
  'No PDF document loaded.': '未加载 PDF 文档。',
  'No PDF file loaded.': '未加载 PDF 文件。',
  'No PDFs could be processed.': '没有可处理的 PDF。',
  'No attachments selected for removal.': '未选择要移除的附件。',
  'No blank pages detected in this PDF.': '此 PDF 中未检测到空白页。',
  'No embedded images were found in the selected PDF(s).':
    '所选 PDF 中未找到嵌入图片。',
  'No files or pages selected to merge.': '未选择要合并的文件或页面。',
  'No items were selected for removal or none were found in the PDF.':
    '未选择要移除的项，或 PDF 中未找到对应内容。',
  'No pages selected for removal.': '未选择要移除的页面。',
  'No tables were detected in this PDF.': '此 PDF 中未检测到表格。',
  'No valid page numbers found.': '未找到有效页码。',
  'No valid pages to save.': '没有可保存的有效页面。',
  'PDF converted to CSV successfully!': 'PDF 已成功转换为 CSV！',
  'PDF converted to SVG successfully!': 'PDF 已成功转换为 SVG！',
  'PDF converted to greyscale successfully!': 'PDF 已成功转换为灰度！',
  'PDF decrypted successfully! Your download has started.': 'PDF 解密成功，已开始下载。',
  'PDF has been sanitized and downloaded.': 'PDF 已清理并完成下载。',
  'PDF organized successfully!': 'PDF 整理成功！',
  'PDF restrictions removed successfully! The file is now fully editable and printable.':
    'PDF 限制已移除，文件现在可完全编辑和打印。',
  'PDF split successfully!': 'PDF 拆分成功！',
  'PDF with layer changes saved!': '已保存含图层更改的 PDF！',
  'PDFs have been mixed successfully!': 'PDF 混合成功！',
  'PDFs merged successfully!': 'PDF 合并成功！',
  'Page numbers added successfully!': '页码添加成功！',
  'Page sizes standardized successfully!': '页面尺寸标准化成功！',
  'Pages combined successfully!': '页面合并成功！',
  'Please select an area to crop.': '请选择裁剪区域。',
  'Protected PDF': '受保护的 PDF',
  'Repair complete!': '修复完成！',
  'Some files could not be repaired.': '部分文件无法修复。',
  'Split complete!': '拆分完成！',
  'The PDF is password protected.': '该 PDF 受密码保护。',
  'The workflow completed successfully!': '工作流已成功完成！',
  'This PDF has no attachments.': '此 PDF 没有附件。',
  'This tool requires PyMuPDF WASM to be configured.': '此工具需要配置 PyMuPDF WASM。',
  'Unknown error occurred.': '发生未知错误。',
  'Worker error occurred. Check console for details.':
    'Worker 发生错误，请查看控制台详情。',
  'Your download has started.': '已开始下载。',
  'ZIP file created successfully!': 'ZIP 文件创建成功！',
  'Failed to add layer:': '添加图层失败：',
  'Failed to download the edited PDF.': '下载编辑后的 PDF 失败。',
  'Failed to load PDF:': '加载 PDF 失败：',
  'Failed to load images:': '加载图片失败：',
  'Failed to load one or more PDF files': '加载一个或多个 PDF 文件失败',
  'Failed to load the image processor. Please ensure your browser supports SharedArrayBuffer (requires HTTPS or localhost).':
    '加载图片处理器失败。请确保浏览器支持 SharedArrayBuffer（需 HTTPS 或 localhost）。',
  'Failed to save PDF:': '保存 PDF 失败：',
  'Pages have been divided successfully!': '页面已成功分割！',
  'Pages have been reordered.': '页面顺序已调整。',
  'Pages have been reversed successfully!': '页面顺序已成功反转！',
  'Please draw a rectangle on at least one page to select the crop area.':
    '请至少在一页上绘制矩形以选择裁剪区域。',
  'Please ensure all page numbers in the order are unique.':
    '请确保顺序中的页码互不重复。',
  'Please enter a layer name': '请输入图层名称',
  'Please enter a page order.': '请输入页面顺序。',
  'Please enter a user password.': '请输入用户密码。',
  'Please enter a valid number of pages (1 or more).':
    '请输入有效页数（至少 1 页）。',
  'Please enter a valid page range (e.g., 1-5, 8, 11-13).':
    '请输入有效页码范围（例如 1-5、8、11-13）。',
  'Please enter page numbers to extract.': '请输入要提取的页码。',
  'Please enter some Markdown text.': '请输入 Markdown 文本。',
  'Please enter some text to convert.': '请输入要转换的文本。',
  'Please select PDF files to create a ZIP archive.': '请选择 PDF 文件以创建 ZIP 压缩包。',
  'Please select a .pem, .crt, .cer, or .der certificate file.':
    '请选择 .pem、.crt、.cer 或 .der 证书文件。',
  'Please select a valid PDF file.': '请选择有效的 PDF 文件。',
  'Please select an area on at least one page to crop.':
    '请至少在一页上选择裁剪区域。',
  'Please select at least one BMP file.': '请至少选择一个 BMP 文件。',
  'Please select at least one CSV file.': '请至少选择一个 CSV 文件。',
  'Please select at least one Excel file.': '请至少选择一个 Excel 文件。',
  'Please select at least one HEIC file.': '请至少选择一个 HEIC 文件。',
  'Please select at least one JPG file.': '请至少选择一个 JPG 文件。',
  'Please select at least one JPG or JPEG2000 image.':
    '请至少选择一张 JPG 或 JPEG2000 图片。',
  'Please select at least one ODT file.': '请至少选择一个 ODT 文件。',
  'Please select at least one PowerPoint file.': '请至少选择一个 PowerPoint 文件。',
  'Please select at least one RTF file.': '请至少选择一个 RTF 文件。',
  'Please select at least one SVG file.': '请至少选择一个 SVG 文件。',
  'Please select at least one TIFF file.': '请至少选择一个 TIFF 文件。',
  'Please select at least one Word document.': '请至少选择一个 Word 文档。',
  'Please select at least one image file.': '请至少选择一张图片文件。',
  'Please select at least one text file.': '请至少选择一个文本文件。',
  'Please select one or more PDF files.': '请选择一个或多个 PDF 文件。',
  'Please specify a page range for page-level attachments.':
    '请为页面级附件指定页码范围。',
  'Please upload a .docx file first.': '请先上传 .docx 文件。',
  'Please upload at least two PDF files to alternate and mix.':
    '请至少上传两个 PDF 文件以交替混合。',
  'Please upload both a base PDF and an overlay/underlay PDF.':
    '请同时上传基础 PDF 和叠加/衬底 PDF。',
  'Please upload valid PDF files.': '请上传有效的 PDF 文件。',
  'Please use the Download button in the PDF viewer toolbar above.':
    '请使用上方 PDF 查看器工具栏中的下载按钮。',
  'Please wait for the form to finish loading.': '请等待表单加载完成。',
  'Scanner effect applied successfully!': '扫描效果已成功应用！',
  'Signed PDF saved successfully!': '已签名 PDF 保存成功！',
  'Some files were skipped because they are not supported images.':
    '部分文件已跳过，因其不是支持的图片格式。',
  'Some files were skipped. Only HEIC/HEIF files are allowed.':
    '部分文件已跳过，仅允许 HEIC/HEIF 文件。',
  'Some files were skipped. Only JPG, JPEG, JP2, and JPX files are allowed.':
    '部分文件已跳过，仅允许 JPG、JPEG、JP2、JPX 文件。',
  'Some files were skipped. Only PDF files are allowed.':
    '部分文件已跳过，仅允许 PDF 文件。',
  'Some files were skipped. Only PNG images are allowed.':
    '部分文件已跳过，仅允许 PNG 图片。',
  'Some files were skipped. Only SVG graphics are allowed.':
    '部分文件已跳过，仅允许 SVG 图形。',
  'Some files were skipped. Only TIFF files are allowed.':
    '部分文件已跳过，仅允许 TIFF 文件。',
  'Some files were skipped. Only WebP images are allowed.':
    '部分文件已跳过，仅允许 WebP 图片。',
  'Some files were skipped. Only supported image formats are allowed.':
    '部分文件已跳过，仅允许支持的图片格式。',
  'Some files were skipped. Only text files are allowed.':
    '部分文件已跳过，仅允许文本文件。',
  'Some pages could not be processed. Please try again.':
    '部分页面无法处理，请重试。',
  'Text converted to PDF successfully!': '文本已成功转换为 PDF！',
  'Text extracted successfully!': '文本提取成功！',
  'The PDF file(s) do not contain any attachments to extract.':
    'PDF 文件中不包含可提取的附件。',
  'The PDF viewer is still initializing.': 'PDF 查看器仍在初始化。',
  'The current password you entered is incorrect. Please try again.':
    '当前密码不正确，请重试。',
  'The password you entered is incorrect. Please try again.':
    '密码不正确，请重试。',
  'The specified page order is incomplete or contains invalid page numbers. Please ensure you provide a new position for every original page.':
    '指定的页面顺序不完整或包含无效页码。请为每个原始页面提供新位置。',
  'This PDF is password-protected. Please enter the current password to proceed.':
    '该 PDF 受密码保护，请输入当前密码以继续。',
  'Unable to decrypt the PDF with the provided password.':
    '无法使用提供的密码解密 PDF。',
  'Unable to repair any of the uploaded PDF files.':
    '无法修复任何已上传的 PDF 文件。',
  'You cannot delete the last page of the document.': '不能删除文档的最后一页。',
  'Your PDF has been cropped and the download has started.':
    'PDF 已裁剪，下载已开始。',
  'Your PDF has been posterized.': 'PDF 已制作海报版。',
  'Your workflow needs at least one input node and one output node to run.':
    '工作流需要至少一个输入节点和一个输出节点才能运行。',
  Close: '关闭',
  'Error generating PDF:': '生成 PDF 时出错：',
  'Error loading PDF file. Please try again with a valid PDF.':
    '加载 PDF 失败，请使用有效的 PDF 重试。',
  'No Selection': '未选择',
  'Please select pages to rotate.': '请选择要旋转的页面。',
  'Please select pages to delete.': '请选择要删除的页面。',
  'Please select pages to duplicate.': '请选择要复制的页面。',
  'Please upload PDFs first.': '请先上传 PDF。',
  'PDF downloaded successfully.': 'PDF 下载成功。',
  'Failed to create PDF.': '创建 PDF 失败。',
  'Failed to create split PDFs.': '创建拆分 PDF 失败。',
};

const map = { ...manual, ...EXTRA_MESSAGES };

for (const m of extracted.messages || []) {
  const c = clean(m);
  if (!map[c]) map[c] = EXTRA_MESSAGES[c] || manual[c];
}

for (const l of extracted.loaders || []) {
  const c = clean(l);
  if (!map[c]) map[c] = manual[c];
}

const allStrings = [
  ...extracted.titles,
  ...extracted.messages,
  ...extracted.loaders,
].map(clean);
const missing = [...new Set(allStrings.filter((s) => !map[s] || map[s] === s))];

const lines = Object.entries(map)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([en, zh]) => `  ${JSON.stringify(en)}: ${JSON.stringify(zh)},`);

const templateRules = `export const UI_TEMPLATE_RULES: Array<{ re: RegExp; fmt: (...args: string[]) => string }> = [
  { re: /^Loading page (.+)\\.\\.\\.$/, fmt: (n) => \`正在加载第 \${n} 页…\` },
  { re: /^Flattening page (.+) of (.+)\\.\\.\\.$/, fmt: (a, b) => \`正在扁平化第 \${a}/\${b} 页…\` },
  { re: /^Processing page (.+) of (.+)\\.\\.\\.$/, fmt: (a, b) => \`正在处理第 \${a}/\${b} 页…\` },
  { re: /^Converting (.+)\\.\\.\\.$/, fmt: (name) => \`正在转换 \${name}…\` },
  { re: /^Converting (.+)\\/(.+): (.+)\\.\\.\\.$/, fmt: (a, b, name) => \`正在转换 \${b}/\${a}：\${name}…\` },
  { re: /^Compressing (.+)\\/(.+): (.+)\\.\\.\\.$/, fmt: (a, b, name) => \`正在压缩 \${b}/\${a}：\${name}…\` },
  { re: /^Reading (.+) \\((.+)\\/(.+)\\)\\.\\.\\.$/, fmt: (name, a, b) => \`正在读取 \${name}（\${b}/\${a}）…\` },
  { re: /^Adding (.+) blank pages?\\.\\.\\.$/, fmt: (n) => \`正在添加 \${n} 个空白页…\` },
  { re: /^Splitting PDF (.+)\\/(.+)\\.\\.\\.$/, fmt: (a, b) => \`正在拆分 PDF（\${b}/\${a}）…\` },
  { re: /^Repairing (.+)\\/(.+): (.+)\\.\\.\\.$/, fmt: (a, b, name) => \`正在修复 \${b}/\${a}：\${name}…\` },
  { re: /^OCR page (.+)\\/(.+)\\.\\.\\.$/, fmt: (a, b) => \`正在 OCR 第 \${b}/\${a} 页…\` },
  { re: /^Extracting images from (.+)\\/(.+): (.+)\\.\\.\\.$/, fmt: (a, b, name) => \`正在从 \${b}/\${a} 提取图片：\${name}…\` },
  { re: /^Deskewing (.+)\\/(.+): (.+)\\.\\.\\.$/, fmt: (a, b, name) => \`正在校正倾斜 \${b}/\${a}：\${name}…\` },
  { re: /^Removing blank pages (.+)\\/(.+)\\.\\.\\.$/, fmt: (a, b) => \`正在移除空白页 \${b}/\${a}…\` },
  { re: /^Merging (.+)\\/(.+): (.+)\\.\\.\\.$/, fmt: (a, b, name) => \`正在合并 \${b}/\${a}：\${name}…\` },
  { re: /^Failed to load PDF: (.+)$/, fmt: (msg) => \`加载 PDF 失败：\${msg}\` },
  { re: /^Rendering page previews: (.+)\\/(.+)$/, fmt: (a, b) => \`正在渲染页面预览：\${b}/\${a}\` },
  { re: /^Page (.+) of (.+)$/, fmt: (n, total) => \`第 \${n} 页，共 \${total} 页\` },
  { re: /^Error generating PDF: (.+)$/, fmt: (msg) => \`生成 PDF 时出错：\${msg}\` },
  { re: /^Failed to load PDF: (.+)$/, fmt: (msg) => \`加载 PDF 失败：\${msg}\` },
  { re: /^Failed to save PDF: (.+)$/, fmt: (msg) => \`保存 PDF 失败：\${msg}\` },
  { re: /^Failed to add layer: (.+)$/, fmt: (msg) => \`添加图层失败：\${msg}\` },
];`;

const out = `/** Auto-generated — run: node scripts/build-translate-ui-text.mjs */
export const UI_TEXT_MAP: Record<string, string> = {
${lines.join('\n')}
};

${templateRules}
`;

fs.writeFileSync(
  path.join(root, 'src/js/i18n/ui-text-map.generated.ts'),
  out,
  'utf8'
);

fs.writeFileSync(
  path.join(__dirname, 'ui-text-map-missing.json'),
  JSON.stringify(missing, null, 2),
  'utf8'
);

console.log('entries:', Object.keys(map).length);
console.log('missing:', missing.length);
if (missing.length) missing.slice(0, 30).forEach((s) => console.log(' ?', s));

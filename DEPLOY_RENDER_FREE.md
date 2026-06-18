# Render 免费部署说明

## 1. 上传 GitHub

将本文件夹中的所有文件上传到一个 GitHub 仓库。注意不要只上传 `public` 文件夹，要上传整个项目。

## 2. 创建 Render Web Service

在 Render 新建 Web Service，连接 GitHub 仓库。

## 3. 填写部署参数

```text
Build Command: npm install
Start Command: npm start
Root Directory: 留空
```

## 4. 打开网页

部署完成后，Render 会生成一个 `https://xxxx.onrender.com` 地址。打开后即可使用学生端和教师端。

## 5. 常见问题

- 页面空白：检查是否上传了 `public/index.html`。
- 教师端无数据：确认学生是在 Render 网址上提交，不是在本地 HTML 文件中提交。
- Root Directory：如果项目文件就在仓库根目录，必须留空。

# AI Chatbot Demo

Day la project demo chatbot cho mon Tri tue nhan tao. Muc tieu cua demo la minh hoa cach mot chatbot AI hoat dong trong ung dung web don gian.

## Y tuong demo

Luot xu ly cua chatbot:

1. Nguoi dung nhap cau hoi tren giao dien web.
2. Frontend gui cau hoi den backend qua API `/api/chat`.
3. Backend goi Gemini API de model AI sinh cau tra loi.
4. Backend tra ket qua ve frontend.
5. Frontend hien thi cau tra loi nhu mot ung dung chat.

Day la demo chatbot AI that vi cau tra loi duoc sinh boi model Gemini, khong phai du lieu mock co dinh.

## Cong nghe su dung

- HTML, CSS, JavaScript cho giao dien chat.
- Node.js va Express cho backend API.
- Gemini API cho phan sinh cau tra loi AI.
- Zod de validate request dau vao.

## Cau hinh

Tao file `.env`:

```bash
PORT=5177
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-flash-latest
```

Lay Gemini API key tai:

```text
https://aistudio.google.com/app/apikey
```

## Chay project

```bash
yarn install
yarn dev
```

Mo trinh duyet:

```text
http://localhost:5177
```

## API chinh

### `POST /api/chat`

Request:

```json
{
  "message": "Tri tue nhan tao la gi?",
  "history": []
}
```

Response:

```json
{
  "answer": "Cau tra loi duoc sinh boi Gemini",
  "model": "gemini-flash-latest",
  "provider": "gemini",
  "usage": {
    "inputTokens": 20,
    "outputTokens": 80,
    "totalTokens": 100
  }
}
```

## Cau truc project

```text
AI-test/
  public/
    index.html   # giao dien chat
    styles.css   # giao dien
    main.js      # xu ly chat o frontend
  src/
    config.ts    # doc bien moi truong
    chatbot.ts   # goi Gemini API
    server.ts    # Express server va API route
```

## Noi dung co the thuyet trinh

- Chatbot la ung dung hoi dap giua nguoi dung va model AI.
- Backend giu API key an toan, frontend khong goi Gemini truc tiep.
- History giup chatbot co ngu canh hoi thoai ngan han.
- System prompt dinh huong cach chatbot tra loi.
- Model AI sinh cau tra loi moi dua tren cau hoi, khong lay tu danh sach cau tra loi co san.

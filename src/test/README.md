# Hướng dẫn sử dụng thư mục `src/test`

Tập hợp các helper và mocks dùng cho unit/integration test. Mục tiêu: tất cả các file test helper và mock đặt chung theo cấu trúc rõ ràng để dễ bảo trì.

## Cấu trúc thư mục

```
src/test/
├── helpers/                    # Các helper và utilities
│   ├── test-utils.js          # renderWithProviders, createTestQueryClient
│   └── test-helpers.js        # fillFormField, clickButton, wait helpers
├── mocks/                     # MSW mocks cho API
│   ├── handlers.js            # HTTP request handlers
│   └── server.js              # MSW server setup
├── integration/               # Integration tests
│   ├── SimpleLoginForm.integration.test.js
│   └── TournamentList.integration.test.js
├── unit/                      # Unit tests
│   └── Counter.unit.test.js
├── README.md                  # File này
└── INTEGRATION_TEST_PLAN.md   # Lộ trình viết integration tests
```

## Các file chính:

### `helpers/test-utils.js`
- Chứa `renderWithProviders` và `createTestQueryClient`
- Dùng để render component trong test với các provider cần thiết (React Query, Router)
- Xuất lại tất cả từ `@testing-library/react` để thuận tiện

### `helpers/test-helpers.js`
- Các helper nhỏ: `fillFormField`, `clickButton`, `waitForLoadingToFinish`, `waitForElement`
- Dùng kết hợp với `@testing-library/user-event` và `screen`

### `mocks/handlers.js` và `mocks/server.js`
- `handlers.js` chứa danh sách route mock (dùng `msw` mới - `http` API)
- `server.js` khởi tạo MSW server bằng `setupServer(...handlers)` và export `server`

## Cách sử dụng:

### Integration Tests
```javascript
import { renderWithProviders } from '../helpers/test-utils';
import { fillFormField, clickButton } from '../helpers/test-helpers';
import { server } from '../mocks/server';
```

### Unit Tests
```javascript
import { render, screen } from '@testing-library/react';
// Không cần providers cho unit tests đơn giản
```

## Ví dụ cụ thể:

Xem các file trong `integration/` và `unit/` để tham khảo cách viết test.


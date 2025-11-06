# Hướng dẫn sử dụng thư mục `src/test`

Tập hợp các helper và mocks dùng cho unit/integration test. Mục tiêu: tất cả các file test helper và mock đặt chung để dễ bảo trì.

Các file chính:

- `test-utils.js`
  - Chứa `renderWithProviders` và `createTestQueryClient`.
  - Dùng để render component trong test với các provider cần thiết (React Query, Router).
  - Xuất lại tất cả từ `@testing-library/react` để thuận tiện.

- `test-helpers.js`
  - Các helper nhỏ: `fillFormField`, `clickButton`, `waitForLoadingToFinish`, `waitForElement`.
  - Dùng kết hợp với `@testing-library/user-event` và `screen`.

- `mocks/handlers.js` và `mocks/server.js`
  - `handlers.js` chứa danh sách route mock (dùng `msw` mới - `http` API).
  - `server.js` khởi tạo MSW server bằng `setupServer(...handlers)` và export `server`.

Gợi ý dùng:

- Trong test đơn vị hay tích hợp, import helper:

  - import { renderWithProviders, screen } from '../../test/test-utils';
  - import { fillFormField } from '../../test/test-helpers';

- `src/setupTests.js` đã được cập nhật để import `server` từ `./test/mocks/server` và thiết lập lifecycle (listen/reset/close).

Lưu ý tương thích:

- Để giữ backward-compatibility, thư mục cũ `src/test-utils` vẫn tồn tại nhưng chỉ chứa các re-export đến `src/test`. Bạn nên cập nhật các import trong codebase sang `src/test` dần dần.

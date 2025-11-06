# Lộ trình viết Integration Tests (step-by-step)

Dưới đây là hướng dẫn từng bước để viết và chạy integration tests cho dự án (React + React Query + msw).

1) Môi trường cơ bản
   - Đảm bảo `npm install` đã cài `devDependencies` (ở project này sử dụng `msw`).
   - `src/setupTests.js` đã thiết lập MSW server global cho Jest (listen/reset/close).

2) Cấu trúc test
   - Đặt file test gần component hoặc tất cả test trong `src/test` nếu muốn tập trung.
   - Sử dụng `renderWithProviders` để render component kèm React Query và Router.
   - Sử dụng `createTestQueryClient` nếu cần cấu hình đặc biệt cho QueryClient.

3) Viết test tích hợp mẫu
   - Mục tiêu: test luồng thật sự (flow) giữa UI và API mocked.
   - Ví dụ (pseudo):

     - Import: `import { renderWithProviders, screen } from '../../test/test-utils'`
     - Mock handler: nếu cần thay đổi phản hồi cho test riêng, dùng `server.use()` trong test để override handler.
     - Render component: `const { queryClient } = renderWithProviders(<MyPage />)`
     - Trigger UI: dùng `fillFormField`, `clickButton` để mô phỏng input/submit.
     - Assert: dùng `await screen.findByText(...)` hoặc `waitFor` để đợi kết quả được hiển thị.

4) Thêm/override handlers trong test cụ thể
   - Nếu test cần trả về data đặc biệt, dùng `server.use()` cùng một handler mới để override endpoint.
   - Ví dụ:

     server.use(
       rest.get('https://localhost:7127/api/Tournaments/:id', (req, res, ctx) => {
         return res(ctx.json({ id: 123, name: 'Custom tournament' }));
       })
     );

   - (Lưu ý: project đang sử dụng `msw` http API; nếu muốn dùng `rest` import tương ứng.)

5) Lifecycle trong test
   - `src/setupTests.js` đã gọi `server.listen()` / `server.resetHandlers()` / `server.close()`.
   - Trong những test cần thay handler tạm thời, gọi `server.resetHandlers()` trong `afterEach` không cần thiết (đã có global), nhưng bạn có thể gọi `server.restoreHandlers()` nếu muốn hoàn nguyên.

6) Chạy test
   - Chạy `npm test` (React Scripts) để chạy Jest.
   - Để chạy một suite cụ thể: dùng pattern của Jest hoặc IDE tích hợp.

7) Debugging
   - Nếu test không thấy request được mock: kiểm tra URL chính xác, method và query params; MSW match dựa trên string/param.
   - `src/setupTests.js` đặt `onUnhandledRequest: 'warn'` nên sẽ log warning cho request chưa được mock.

8) Edge cases và đề xuất
   - Kiểm tra trường hợp error từ API (500/4xx) để đảm bảo UI hiển thị lỗi hợp lý.
   - Tách rõ unit và integration tests: unit test mock service layer, integration test mock API endpoints.
   - Giữ handlers generic và dễ override (sử dụng factories hoặc helper tạo data thử nghiệm).

9) Kiểm tra lại sau thay đổi
   - Sau khi di chuyển helpers/mocks, thực thi `npm test` để xác nhận không có import break.

10) Tiếp theo (nâng cao)
   - Thêm test coverage CI, thêm script chạy test trong pipeline.
   - Nếu cần test E2E thật sự (không mock), cân nhắc dùng Playwright/Cypress và môi trường API staging.

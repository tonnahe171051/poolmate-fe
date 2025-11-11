# Tournament Overview - Integration Complete ✅

## Tổng quan tích hợp

Đã tích hợp thành công Tournament Overview với backend API và thiết kế 3 giai đoạn tournament:
1. **Upcoming (Đăng ký)** - Tournament sắp diễn ra, cho phép đăng ký
2. **In Progress (Đang diễn ra)** - Tournament đang diễn ra
3. **Completed (Kết thúc)** - Tournament đã kết thúc

## Files đã tạo/cập nhật

### 1. Services
- ✅ `src/services/tournamentService.js`
  - Thêm method `getTournamentDetail(id)` để lấy tournament overview từ API

### 2. Constants/Enums
- ✅ `src/constants/tournamentEnums.js` (MỚI)
  - TournamentStatus: Upcoming (0), InProgress (1), Completed (2)
  - PlayerType: Singles, Doubles, Teams
  - BracketType: Single/Double Elimination, Round Robin
  - GameType: 8-Ball, 9-Ball, 10-Ball, Straight Pool
  - Rule: WNT, VNEA, APA, BCA
  - BreakFormat: Winner/Alternating/Loser Break
  - PayoutMode: Template, Custom
  - BracketOrdering: Seeded, Random
  - Helper functions: `getStatusLabel()`, `getStatusColor()`, etc.

### 3. Custom Hooks
- ✅ `src/hooks/queries/useTournamentDetail.js` (MỚI)
  - Hook để fetch và manage tournament detail state
  - Returns: `{ tournament, loading, error, refetch }`

### 4. Components
- ✅ `src/pages/Tournament/pages/TournamentOverview.jsx`
  - Refactored hoàn toàn để sử dụng data từ API
  - Hiển thị 3 trạng thái khác nhau với UI riêng biệt
  - Dynamic registration section dựa trên status

- ✅ `src/pages/Tournament/pages/ViewTournament.jsx`
  - Sử dụng `useTournamentDetail` hook
  - Xử lý loading và error states
  - Pass tournament data xuống child components

### 5. Styles
- ✅ `src/pages/Tournament/css/tournamentOverview.css`
  - Thêm styles cho status badges
  - Styles cho 3 trạng thái tournament
  - Tournament flyer display
  - Responsive design

## API Endpoint

```javascript
GET /api/tournaments/{id}
```

**Response Structure:**
```typescript
{
  id: number
  name: string
  description?: string
  startUtc: string (ISO datetime)
  endUtc?: string (ISO datetime)
  status: TournamentStatus (0=Upcoming, 1=InProgress, 2=Completed)
  
  // Settings
  isPublic: boolean
  onlineRegistrationEnabled: boolean
  playerType: PlayerType
  bracketType: BracketType
  gameType: GameType
  bracketOrdering: BracketOrdering
  
  // Game Settings
  bracketSizeEstimate?: number
  winnersRaceTo?: number
  losersRaceTo?: number
  finalsRaceTo?: number
  rule: Rule
  breakFormat?: BreakFormat
  
  // Financial
  entryFee?: number
  adminFee?: number
  addedMoney?: number
  totalPrize?: number
  
  // Related Data
  creatorName: string
  venue?: { id, name, address, city }
  flyerUrl?: string
  
  // Stats
  totalPlayers: number
  totalTables: number
}
```

## Cách sử dụng

### 1. Import hook
```javascript
import useTournamentDetail from '../../../hooks/queries/useTournamentDetail';
```

### 2. Sử dụng trong component
```javascript
const { tournament, loading, error, refetch } = useTournamentDetail(tournamentId);
```

### 3. Hiển thị UI dựa trên trạng thái
```javascript
if (loading) return <Spin />;
if (error) return <Alert message={error} type="error" />;

// Render tournament data
return <TournamentOverview tournament={tournament} />;
```

## UI cho 3 giai đoạn Tournament

### 1. Upcoming (Đăng ký)
- 🟦 Badge màu xanh "Upcoming"
- Hiển thị:
  - Total players registered
  - Spots left (nếu có bracketSizeEstimate)
  - Entry fee
  - Button "Join Tournament"

### 2. In Progress (Đang diễn ra)
- 🟩 Badge màu xanh lá "In Progress"
- Hiển thị:
  - Icon 🎱
  - Text "Tournament is currently in progress"
  - Statistics: Players count, Tables count

### 3. Completed (Kết thúc)
- ⬜ Badge màu xám "Completed"
- Hiển thị:
  - Icon 🏆
  - Text "Tournament has ended"
  - End date
  - Total players
  - Results section (placeholder cho future implementation)

## Enums Mapping

### Status Colors
```javascript
Upcoming:    bg: #E6F7FF, text: #1890FF
InProgress:  bg: #F6FFED, text: #52C41A
Completed:   bg: #F5F5F5, text: #8C8C8C
```

### Game Type Labels
```javascript
0: "8-Ball"
1: "9-Ball"
2: "10-Ball"
3: "Straight Pool"
```

### Bracket Type Labels
```javascript
0: "Single Elimination"
1: "Double Elimination"
2: "Round Robin"
```

## Features

✅ Dynamic data loading từ backend API
✅ Loading states với Spin component
✅ Error handling với Alert component
✅ 3 giai đoạn tournament với UI khác nhau
✅ Status badges với màu sắc phù hợp
✅ Responsive design
✅ Optional fields handling (venue, description, fees, etc.)
✅ Date formatting với locale support
✅ Currency formatting
✅ Flyer image display
✅ Empty states

## Testing Checklist

- [ ] Tournament detail loads correctly từ API
- [ ] Upcoming status hiển thị registration section
- [ ] In Progress status hiển thị progress section
- [ ] Completed status hiển thị completed section
- [ ] Status badge màu sắc đúng
- [ ] All optional fields xử lý gracefully
- [ ] Loading state hoạt động
- [ ] Error state hiển thị message
- [ ] Date formatting đúng
- [ ] Currency formatting đúng
- [ ] Enum labels mapping đúng
- [ ] Responsive trên mobile
- [ ] Flyer image display (nếu có)
- [ ] Venue information (nếu có)

## Next Steps

1. **Tournament Players Tab**
   - Fetch players list từ `/api/tournaments/{id}/players`
   - Display player roster

2. **Tournament Bracket Tab**
   - Fetch bracket từ `/api/tournaments/{id}/bracket`
   - Display bracket visualization

3. **Join Tournament Feature**
   - Implement registration flow
   - POST to `/api/tournaments/{id}/players`

4. **Results Display**
   - Implement results fetching cho completed tournaments
   - Display leaderboard/winners

## Notes

- Backend API endpoint: `GET /api/tournaments/{id}` (AllowAnonymous)
- Tournament service đã có `getTournament(id)` method sẵn
- Enums phải match với backend C# enums
- Date format: ISO 8601 UTC từ backend
- Currency: USD format

---

**Created**: 2025-11-11
**Version**: 1.0
**Status**: ✅ Completed

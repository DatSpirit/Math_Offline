import type { CardMetadata } from '../types/game';

export const CARD_METADATA: Record<string, CardMetadata> = {
  '0': {
    name: 'Số 0',
    flavorText: 'Bắt đầu từ hư vô, kết thúc cũng tại hư vô.',
    abilityName: 'Xóa sổ',
    abilityDesc: 'Làm mất hiệu lực 1 thẻ của đối thủ có phẩm chất (N,R,SR,UR) bằng hoặc thấp hơn lá này.',
    activationCond: 'Kích hoạt: Tự động khi lá 0 xuất hiện.'
  },
  '1': {
    name: 'Số 1',
    flavorText: 'Con đường duy nhất dẫn đến sự thật.',
    abilityName: 'Áp chế lẻ',
    abilityDesc: 'Nếu kết quả của bạn là số lẻ, đối thủ bị giảm 15% tổng điểm lượt này.',
    activationCond: 'Kích hoạt: Tự động.'
  },
  '2': {
    name: 'Số 2',
    flavorText: 'Toán học không chỉ là sự hơn thua, mà còn là sự hài hòa. Khi tất cả là một, không ai bị bỏ lại phía sau.',
    abilityName: 'San sẻ',
    abilityDesc: 'Cộng tổng điểm lượt của cả hai bên và chia đều cho mỗi người.',
    activationCond: 'Kích hoạt: Tự động khi có lá 2.'
  },
  '3': {
    name: 'Số 3',
    flavorText: 'Ba điểm là hình dạng bền vững nhất trong tự nhiên.',
    abilityName: 'Nền tảng vững chắc',
    abilityDesc: 'Khi lá 3 xuất hiện trong biểu thức lượt 3, điểm lượt đó được cộng thêm 15.',
    activationCond: 'Kích hoạt: lượt 3, lá 3 phải là một trong các toán hạng.'
  },
  '4': {
    name: 'Số 4',
    flavorText: 'Bốn phương tám hướng, sự cân bằng của vũ trụ.',
    abilityName: 'Phản đòn',
    abilityDesc: 'Nếu đối thủ thắng lượt trước, lá 4 tăng 20% sức mạnh.',
    activationCond: 'Kích hoạt: Tự động.'
  },
  '5': {
    name: 'Số 5',
    flavorText: 'Sự tương sinh tương khắc tạo nên sự sống.',
    abilityName: 'Lật kèo',
    abilityDesc: 'Nếu bạn đang thua điểm tổng, lá 5 tăng 50% sức mạnh.',
    activationCond: 'Kích hoạt: Tự động.'
  },
  '6': {
    name: 'Số 6',
    flavorText: 'Lục giác là cấu trúc tối ưu nhất của tự nhiên.',
    abilityName: 'Cấu trúc hoàn hảo',
    abilityDesc: 'Dùng lá 6 ở lượt 6 tăng 30% tổng điểm lượt.',
    activationCond: 'Kích hoạt: Lượt 6.'
  },
  '7': {
    name: 'Số 7',
    flavorText: 'Bảy ngôi sao dẫn lối trong đêm tối.',
    abilityName: 'May mắn',
    abilityDesc: 'Có 20% cơ hội nhân đôi điểm lượt khi có lá 7.',
    activationCond: 'Kích hoạt: Ngẫu nhiên.'
  },
  '8': {
    name: 'Số 8',
    flavorText: 'Vòng tròn vô tận của sự chuyển hóa.',
    abilityName: 'Cân bằng',
    abilityDesc: 'Nếu kết quả là số chẵn, lá 8 cộng thêm 10 điểm gốc.',
    activationCond: 'Kích hoạt: Tự động.'
  },
  '9': {
    name: 'Số 9',
    flavorText: 'Sức mạnh tối thượng của loài rồng.',
    abilityName: 'Thống trị',
    abilityDesc: 'Mỗi lá cấp cao (SR/UR) trong tay giúp lá 9 tăng 10% sức mạnh.',
    activationCond: 'Kích hoạt: Tự động.'
  },
  '+': {
    name: 'Phép Cộng',
    abilityName: 'Tích lũy',
    abilityDesc: 'Mỗi dấu + trong biểu thức tăng 5% hệ số nhân.',
    activationCond: 'Kích hoạt: Tự động.'
  },
  '-': {
    name: 'Phép Trừ',
    abilityName: 'Phá hoại',
    abilityDesc: 'Nếu kết quả của bạn > đối thủ, đối thủ bị trừ 20% điểm lượt này.',
    activationCond: 'Kích hoạt: Sau khi so điểm.'
  },
  '*': {
    name: 'Phép Nhân',
    abilityName: 'Đột biến chẵn',
    abilityDesc: 'X2 hệ số nhân nếu kết quả cuối cùng là số chẵn.',
    activationCond: 'Kích hoạt: Tự động.'
  },
  '/': {
    name: 'Phép Chia',
    abilityName: 'Bùng nổ lẻ',
    abilityDesc: 'X3 hệ số nhân nếu kết quả cuối cùng là số lẻ.',
    activationCond: 'Kích hoạt: Tự động.'
  }
};

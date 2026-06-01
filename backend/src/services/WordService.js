class WordService {
  constructor() {
    this.words = [
      "APPLE",
      "TIGER",
      "HOUSE",
      "CAR",
      "PHONE",
      "RIVER",
      "PENCIL",
      "BOTTLE",
      "CHAIR",
      "TRAIN"
    ];
  }

  getRandomWords(count = 3) {
    const shuffled =
      [...this.words]
      .sort(() => 0.5 - Math.random());

    return shuffled.slice(0, count);
  }
}

module.exports = WordService;
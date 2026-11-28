export type PartOfSpeech = 'noun' | 'verb' | 'noun / verb' | 'adjective';

export interface Word {
  /** Stable ID. Never change it when you edit the text around it. */
  id: string;
  term: string;
  partOfSpeech: PartOfSpeech;
  definition: string;
  example: string;
  /** An optional usage note that adds context without repeating the definition. */
  tip?: string;
}

export interface Lesson {
  id: string;
  title: string;
  goal: string;
  words: Word[];
}

export interface Level {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  canDo: string[];
  lessons: Lesson[];
}

/**
 * The course is three levels, two lessons per level, four words per lesson.
 * Level 1 uses the words from the first demo; levels 2 and 3 are new material.
 * Every definition is written for a learner of English, not for a football expert.
 */
export const levels: Level[] = [
  {
    id: 'level-1',
    number: '01',
    title: 'Match day',
    tagline: 'The words you hear in every game.',
    description:
      'Start where every match starts: the ball, the score and the result. Four words about the game itself, then four about how it ends.',
    canDo: [
      'Talk about a pass, a goal and a match.',
      'Say who won, who lost and how the score finished.',
    ],
    lessons: [
      {
        id: 'match-basics',
        title: 'Talk about a match',
        goal: 'Use pass, goal, match and team in one sentence about a game.',
        words: [
          {
            id: 'pass',
            term: 'pass',
            partOfSpeech: 'noun / verb',
            definition: 'A kick that sends the ball to a teammate.',
            example: 'That was a good pass.',
            tip: 'As a verb: to pass the ball. A one-two is a short pass that comes straight back to you.',
          },
          {
            id: 'goal',
            term: 'goal',
            partOfSpeech: 'noun',
            definition: 'A point scored when the ball crosses the line between the posts.',
            example: 'He scored a goal.',
            tip: 'The same word names the net itself: the ball went into the goal.',
          },
          {
            id: 'match',
            term: 'match',
            partOfSpeech: 'noun',
            definition: 'A game between two teams.',
            example: 'The match starts at six.',
            tip: 'British English says match. American English usually says game.',
          },
          {
            id: 'team',
            term: 'team',
            partOfSpeech: 'noun',
            definition: 'The group of players who play together for one club or country.',
            example: 'The whole team ran to the corner.',
            tip: 'In British English a team can take a plural verb: the team are playing well.',
          },
        ],
      },
      {
        id: 'the-result',
        title: 'The result',
        goal: 'Say who won, who lost and what the score was.',
        words: [
          {
            id: 'score',
            term: 'score',
            partOfSpeech: 'noun / verb',
            definition: 'The number of goals each team has.',
            example: 'The final score was two–one.',
            tip: 'Say the score as two–one, not two to one. As a verb: he scored twice.',
          },
          {
            id: 'draw',
            term: 'draw',
            partOfSpeech: 'noun',
            definition: 'A match that ends with the same number of goals for both teams.',
            example: 'The match ended in a draw.',
            tip: 'American English usually says tie. As a verb: we drew one–one.',
          },
          {
            id: 'win',
            term: 'win',
            partOfSpeech: 'verb',
            definition: 'To finish a match with more goals than the other team.',
            example: 'We won two–one.',
            tip: 'The past tense is won. The noun is a win: a good win away from home.',
          },
          {
            id: 'lose',
            term: 'lose',
            partOfSpeech: 'verb',
            definition: 'To finish a match with fewer goals than the other team.',
            example: 'They lost at home.',
            tip: 'The past tense is lost. The noun is a loss: a bad loss at home.',
          },
        ],
      },
    ],
  },
  {
    id: 'level-2',
    number: '02',
    title: 'On the pitch',
    tagline: 'Positions, and the actions you see every minute.',
    description:
      'Now the players. Four words for the lines of a team, then four for what a player does with the ball at their feet.',
    canDo: [
      'Name the four lines of a team in English.',
      'Describe a shot, a tackle, a dribble and a cross.',
    ],
    lessons: [
      {
        id: 'positions',
        title: 'Positions',
        goal: 'Name the four lines of a team, from the goalkeeper to the striker.',
        words: [
          {
            id: 'goalkeeper',
            term: 'goalkeeper',
            partOfSpeech: 'noun',
            definition: 'The player who stops the ball going into the net.',
            example: 'The goalkeeper caught the ball.',
            tip: 'Short form: keeper. American English also says goalie.',
          },
          {
            id: 'defender',
            term: 'defender',
            partOfSpeech: 'noun',
            definition: 'A player whose main job is to stop the other team from scoring.',
            example: 'The defender cleared the ball.',
            tip: 'The line of defenders is the defence in British English, defense in American English.',
          },
          {
            id: 'midfielder',
            term: 'midfielder',
            partOfSpeech: 'noun',
            definition: 'A player in the middle of the pitch, linking defence and attack.',
            example: 'The midfielder passed forward.',
            tip: 'The middle area itself is the midfield.',
          },
          {
            id: 'striker',
            term: 'striker',
            partOfSpeech: 'noun',
            definition: 'A player whose main job is to score goals.',
            example: 'The striker shot from the edge of the box.',
            tip: 'Also called a forward. The box is the penalty area.',
          },
        ],
      },
      {
        id: 'on-the-ball',
        title: 'Actions on the ball',
        goal: 'Describe what a player does with the ball: shoot, tackle, dribble, cross.',
        words: [
          {
            id: 'shoot',
            term: 'shoot',
            partOfSpeech: 'verb',
            definition: 'To kick the ball towards the goal.',
            example: 'He shot from twenty metres.',
            tip: 'The past tense is shot. The noun is a shot: a shot on target.',
          },
          {
            id: 'tackle',
            term: 'tackle',
            partOfSpeech: 'noun / verb',
            definition: 'To take the ball from an opponent with your feet.',
            example: 'A clean tackle won the ball back.',
            tip: 'A tackle that hits the player before the ball is a foul.',
          },
          {
            id: 'dribble',
            term: 'dribble',
            partOfSpeech: 'verb',
            definition: 'To run with the ball past opponents.',
            example: 'She dribbled past two players.',
            tip: 'In basketball, dribble means bouncing the ball. In football it means running with it.',
          },
          {
            id: 'cross',
            term: 'cross',
            partOfSpeech: 'noun / verb',
            definition: 'To pass the ball from the side of the pitch into the penalty area.',
            example: 'He crossed to the far post.',
            tip: 'The far post is the goalpost furthest from the ball. A cross is also a noun.',
          },
        ],
      },
    ],
  },
  {
    id: 'level-3',
    number: '03',
    title: 'Reading the game',
    tagline: 'How teams play, and the rules that decide it.',
    description:
      'The language of analysis. Four words for the way a team sets up and attacks, then four for the rules that stop play.',
    canDo: [
      'Talk about possession, pressing, counter-attacks and formations.',
      'Explain an offside, a foul, a free kick and a penalty.',
    ],
    lessons: [
      {
        id: 'how-teams-play',
        title: 'How teams play',
        goal: 'Talk about possession, pressing, a counter-attack and a formation.',
        words: [
          {
            id: 'possession',
            term: 'possession',
            partOfSpeech: 'noun',
            definition: 'How much of the match a team has the ball.',
            example: 'They had sixty per cent possession.',
            tip: 'A player without the ball is off the ball. Keeping the ball is keeping possession.',
          },
          {
            id: 'pressing',
            term: 'pressing',
            partOfSpeech: 'noun',
            definition: 'When a team runs to close down the opponent who has the ball.',
            example: 'High pressing forced a mistake.',
            tip: 'From the verb to press. Pressing high means doing it near the opponent’s goal.',
          },
          {
            id: 'counter-attack',
            term: 'counter-attack',
            partOfSpeech: 'noun',
            definition: 'A fast attack that starts right after winning the ball.',
            example: 'They scored from a counter-attack.',
            tip: 'Often shortened to counter. As a verb: to counter-attack.',
          },
          {
            id: 'formation',
            term: 'formation',
            partOfSpeech: 'noun',
            definition: 'The way a team arranges its players, written as numbers such as four–three–three.',
            example: 'The coach changed the formation at half-time.',
            tip: 'The numbers count defenders, midfielders and forwards, in that order.',
          },
        ],
      },
      {
        id: 'rules-in-play',
        title: 'The rules in play',
        goal: 'Explain offside, a foul, a free kick and a penalty.',
        words: [
          {
            id: 'offside',
            term: 'offside',
            partOfSpeech: 'adjective',
            definition: 'The rule that stops an attacker waiting behind the last defender for a pass.',
            example: 'The goal was ruled out for offside.',
            tip: 'The assistant referee judges the position when the pass is played, not when the ball arrives.',
          },
          {
            id: 'foul',
            term: 'foul',
            partOfSpeech: 'noun',
            definition: 'An action against an opponent that breaks the rules.',
            example: 'The referee gave a foul.',
            tip: 'A foul inside the penalty area can give the other team a penalty.',
          },
          {
            id: 'free-kick',
            term: 'free kick',
            partOfSpeech: 'noun',
            definition: 'A kick a team is given after the other team commits a foul.',
            example: 'They scored from a free kick.',
            tip: 'A direct free kick can go straight at goal. An indirect one must touch another player first.',
          },
          {
            id: 'penalty',
            term: 'penalty',
            partOfSpeech: 'noun',
            definition: 'A shot at goal from eleven metres, given after a foul inside the penalty area.',
            example: 'He scored the penalty.',
            tip: 'Also called a spot kick. A penalty shootout decides a cup match that ends level.',
          },
        ],
      },
    ],
  },
];

export const allLessons: Lesson[] = levels.flatMap((level) => level.lessons);

export function findLevel(levelId: string): Level | undefined {
  return levels.find((level) => level.id === levelId);
}

export function findLesson(lessonId: string): Lesson | undefined {
  return allLessons.find((lesson) => lesson.id === lessonId);
}

export function levelForLesson(lesson: Lesson): Level {
  return levels.find((level) => level.lessons.some((item) => item.id === lesson.id)) ?? levels[0];
}

export function levelWords(level: Level): Word[] {
  return level.lessons.flatMap((lesson) => lesson.words);
}

export const totalWords = allLessons.reduce((count, lesson) => count + lesson.words.length, 0);

/** The lesson after this one in the same level, or undefined at the end of a level. */
export function nextLesson(lesson: Lesson): Lesson | undefined {
  const level = levelForLesson(lesson);
  const index = level.lessons.findIndex((item) => item.id === lesson.id);
  return level.lessons[index + 1];
}

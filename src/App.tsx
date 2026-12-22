import React from 'react'
import { useEffect, useMemo, useState, useRef } from 'react'
import {
  LayoutDashboard, CalendarDays, Clock3, BookOpen, Library, Timer,
  ClipboardList, GraduationCap, FileText, ChartNoAxesCombined, Target,
  BarChart3, BrainCircuit, Settings, Plus, Search, ChevronLeft,
  ChevronRight, Play, Pause, Square, Check, Save, Trash2, X, BookMarked,
  Sparkles, PanelLeftClose, PanelLeftOpen, Pencil
} from 'lucide-react'

type Task = {
  id: number
  subject: string
  detail: string
  start: string
  end: string
  done: boolean
  date: string
}

type Book = {
  id: number
  name: string
  subject: string
  chapters: number
  progress: number
  archived: boolean
  units?: {
    name: string
    subchapters: boolean[]
  }[]
}

type StudyLog = {
  id: number
  subject: string
  detail: string
  minutes: number
  date: string
}

type ExamRow = {
  id: number
  name: string
  subject: string
  score: string
  grade?: string
  term?: string
  gradeLevel?: string
  examMonth?: string
}

type SchoolGradeRow = {
  id: number
  gradeLevel: string
  term: string
  subject: string
  credits: string
  rank: string
  achievement: string
}

type SubjectList = Record<string, string[]>
type UniversityGoal = {
  id: number
  university: string
  department: string
  admissionType: string
  memo: string
  preparations: {
    id: number
    name: string
    done: boolean
  }[]
}

const menus = [
  ['대시보드', LayoutDashboard],
  ['플래너', CalendarDays],
  ['시간표', Clock3],
  ['과목 관리', BookOpen],
  ['교재 관리', Library],
  ['공부 기록', ClipboardList],
  ['내신 관리', GraduationCap],
  ['모의고사 관리', FileText],
  ['성적 분석', ChartNoAxesCombined],
  ['대학 목표', Target],
  ['통계', BarChart3],
  ['목표 관리', Check],
  ['AI 분석', BrainCircuit],
  ['변형 문제 생성', Sparkles],
  ['설정', Settings]
] as const

const today = () => new Date().toLocaleDateString('sv-SE')

const read = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
}

const fmt = (n: number) =>
  `${Math.floor(n / 60).toString().padStart(2, '0')}:${(n % 60).toString().padStart(2, '0')}`

const semesterKey = (grade: string, term: string) =>
  `${grade}-${term}`

const achievementPoint: Record<string, number> = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1
}

export default function App() {
  const [active, setActive] = useState('대시보드')
  const [collapsed, setCollapsed] = useState(false)

  const [tasks, setTasks] = useState<Task[]>(() => read('sm_tasks', []))
  const [books, setBooks] = useState<Book[]>(() => read('sm_books', []))
  const [logs, setLogs] = useState<StudyLog[]>(() => read('sm_logs', []))

  const [subject, setSubject] = useState('국어')
  const [detail, setDetail] = useState('')
  const [start, setStart] = useState('09:00')
  const [end, setEnd] = useState('10:00')

  const [showTask, setShowTask] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const [selectedSlots, setSelectedSlots] = useState<number[]>([])
  const [isSelecting, setIsSelecting] = useState(false)

  const dragStartRef = useRef<number | null>(null)
  const didDragRef = useRef(false)

  const [bookName, setBookName] = useState('')
  const [bookSubject, setBookSubject] = useState('수학')
  const [chapters, setChapters] = useState(20)

  const [subchapterCounts, setSubchapterCounts] = useState<number[]>(
    Array(20).fill(3)
  )

  const [expandedBookId, setExpandedBookId] = useState<number | null>(null)
  const [query, setQuery] = useState('')

  const [timerTask, setTimerTask] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const [timerNote, setTimerNote] = useState('')

  const [monthOffset, setMonthOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState(today())

    // 모의고사 성적
  const [examRows, setExamRows] = useState<ExamRow[]>(
    () => read('sm_exams', [])
  )

  const [mockGrade, setMockGrade] = useState('고1')
  const [mockMonth, setMockMonth] = useState('3월')

  const [mockSubjects, setMockSubjects] = useState<SubjectList>(
    () => read('sm_mock_subjects', {})
  )

  const [examSubject, setExamSubject] = useState('국어')
  const [examScore, setExamScore] = useState('')
  const [newMockSubject, setNewMockSubject] = useState('')

  // 내신 관리
  const [examGrade, setExamGrade] = useState('고1')
  const [examTerm, setExamTerm] = useState('1학기')

  const [schoolGrades, setSchoolGrades] = useState<SchoolGradeRow[]>(
    () => read('sm_school_grades', [])
  )

  const [schoolSubjects, setSchoolSubjects] = useState<SubjectList>(
    () => read('sm_school_subjects', {})
  )

  const [newSchoolSubject, setNewSchoolSubject] = useState('')

  // 성적 분석
  const [analysisGrade, setAnalysisGrade] = useState('전체')

  const [goals, setGoals] = useState<string[]>(() => read('sm_goals', []))
   const [analysisHistory, setAnalysisHistory] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('sm_analysis_history') || '[]')
    } catch {
      return []
    }
  })
 
  // 대학 목표
const [universityGoals, setUniversityGoals] = useState<UniversityGoal[]>(
  () => read('sm_university_goals', [])
)

const [universityInput, setUniversityInput] = useState('')
const [departmentInput, setDepartmentInput] = useState('')
const [admissionInput, setAdmissionInput] = useState('학생부종합')
const [memoInput, setMemoInput] = useState('')
const [preparationInputs, setPreparationInputs] = useState<Record<number, string>>({})
  const [goalInput, setGoalInput] = useState('')

  // 데이터 저장
  useEffect(() => {
    localStorage.setItem('sm_tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('sm_books', JSON.stringify(books))
  }, [books])

  useEffect(() => {
    localStorage.setItem('sm_logs', JSON.stringify(logs))
  }, [logs])

  useEffect(() => {
    localStorage.setItem('sm_exams', JSON.stringify(examRows))
  }, [examRows])

  useEffect(() => {
    localStorage.setItem('sm_goals', JSON.stringify(goals))
  }, [goals])

  useEffect(() => {
    localStorage.setItem('sm_school_grades', JSON.stringify(schoolGrades))
  }, [schoolGrades])

  useEffect(() => {
    localStorage.setItem('sm_school_subjects', JSON.stringify(schoolSubjects))
  }, [schoolSubjects])

  useEffect(() => {
    if (!running) return

    const id = window.setInterval(() => setSeconds(s => s + 1), 1000)

    return () => window.clearInterval(id)
  }, [running])

    useEffect(() => {
    localStorage.setItem(
      'sm_mock_subjects',
      JSON.stringify(mockSubjects)
    )
  }, [mockSubjects])

  useEffect(() => {
  localStorage.setItem(
    'sm_university_goals',
    JSON.stringify(universityGoals)
  )
}, [universityGoals])

  useEffect(() => {
    localStorage.setItem(
      'sm_analysis_history',
      JSON.stringify(analysisHistory)
    )
  }, [analysisHistory])

  // 드래그 중 화면 가장자리에서 자동 스크롤
  useEffect(() => {
    if (!isSelecting) return

    const handlePointerMove = (e: PointerEvent) => {
      const edge = 70
      const speed = 12

      if (e.clientY < edge) {
        window.scrollBy(0, -speed)
      } else if (e.clientY > window.innerHeight - edge) {
        window.scrollBy(0, speed)
      }
    }

    window.addEventListener('pointermove', handlePointerMove)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
    }
  }, [isSelecting])

  const todayTasks = tasks.filter(t => t.date === today())
  const selectedDateTasks = tasks.filter(t => t.date === selectedDate)

  const todayMinutes = logs
    .filter(l => l.date === today())
    .reduce((a, b) => a + b.minutes, 0)

  // 내신 평균 계산
  const validSchoolGrades = schoolGrades.filter(r =>
    Number(r.credits) > 0 &&
    Number(r.rank) >= 1 &&
    Number(r.rank) <= 5
  )

  const weightedRank = (rows: SchoolGradeRow[]) => {
    const valid = rows.filter(r =>
      Number(r.credits) > 0 &&
      Number(r.rank) >= 1 &&
      Number(r.rank) <= 5
    )

    const totalCredits = valid.reduce(
      (sum, r) => sum + Number(r.credits),
      0
    )

    if (!totalCredits) return null

    const total = valid.reduce(
      (sum, r) => sum + Number(r.rank) * Number(r.credits),
      0
    )

    return total / totalCredits
  }

  const weightedAchievement = (rows: SchoolGradeRow[]) => {
    const valid = rows.filter(r =>
      Number(r.credits) > 0 &&
      achievementPoint[r.achievement]
    )

    const totalCredits = valid.reduce(
      (sum, r) => sum + Number(r.credits),
      0
    )

    if (!totalCredits) return null

    const total = valid.reduce(
      (sum, r) =>
        sum + achievementPoint[r.achievement] * Number(r.credits),
      0
    )

    return total / totalCredits
  }

  const combinedScore = (rows: SchoolGradeRow[]) => {
    const valid = rows.filter(r =>
      Number(r.credits) > 0 &&
      Number(r.rank) >= 1 &&
      Number(r.rank) <= 5 &&
      achievementPoint[r.achievement]
    )

    const totalCredits = valid.reduce(
      (sum, r) => sum + Number(r.credits),
      0
    )

    if (!totalCredits) return null

    const total = valid.reduce((sum, r) => {
      const rankPoint = 6 - Number(r.rank)
      const achievement = achievementPoint[r.achievement]

      return sum + ((rankPoint + achievement) / 2) * Number(r.credits)
    }, 0)

    return total / totalCredits
  }

  const averageText = (value: number | null) =>
    value === null ? '-' : value.toFixed(2)

  // 일정 추가
  const addTask = () => {
    if (!detail.trim()) {
      return alert('학습 내용을 입력해 주세요.')
    }

    if (end <= start) {
      return alert('종료 시간은 시작 시간보다 늦어야 합니다.')
    }

    const conflict = selectedDateTasks.some(
      t => start < t.end && end > t.start
    )

    if (conflict) {
      return alert('기존 일정과 시간이 겹칩니다.')
    }

    setTasks(old => [
      ...old,
      {
        id: Date.now(),
        subject,
        detail: detail.trim(),
        start,
        end,
        done: false,
        date: selectedDate
      }
    ])

    setDetail('')
    setShowTask(false)
  }

  const deleteTask = (id: number) => {
    if (!confirm('이 일정을 삭제할까요?')) return

    setTasks(old => old.filter(task => task.id !== id))
    setSelectedTask(null)
  }

  // 교재 추가
  const addBook = () => {
    if (!bookName.trim() || !Number.isInteger(chapters) || chapters < 1) {
      return alert('교재명과 올바른 단원 수를 입력해 주세요.')
    }

    if (
      subchapterCounts.slice(0, chapters).some(
        count => !Number.isInteger(count) || count < 1
      )
    ) {
      return alert('각 단원의 소단원 수를 1 이상으로 입력해 주세요.')
    }

    const units = Array.from({ length: chapters }, (_, i) => ({
      name: `${i + 1}단원`,
      subchapters: Array(subchapterCounts[i] ?? 3).fill(false)
    }))

    setBooks(old => [
      ...old,
      {
        id: Date.now(),
        name: bookName.trim(),
        subject: bookSubject,
        chapters,
        progress: 0,
        archived: false,
        units
      }
    ])

    setBookName('')
  }

  // 타이머 기록 저장
  const saveTimer = () => {
    if (!timerTask) {
      return alert('타이머에 연결할 일정을 선택해 주세요.')
    }

    const minutes = Math.max(1, Math.round(seconds / 60))

    setLogs(old => [
      {
        id: Date.now(),
        subject: tasks.find(t => String(t.id) === timerTask)?.subject || '기타',
        detail: timerNote || tasks.find(t => String(t.id) === timerTask)?.detail || '학습',
        minutes,
        date: today()
      },
      ...old
    ])

    setSeconds(0)
    setRunning(false)
    setTimerNote('')

    alert('공부 기록을 저장했습니다.')
  }

  // 달력
  const calendarDate = useMemo(() => {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() + monthOffset)
    return d
  }, [monthOffset])

  const calendarCells = useMemo(() => {
    const first = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth(),
      1
    ).getDay()

    const count = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth() + 1,
      0
    ).getDate()

    return [
      ...Array(first).fill(0),
      ...Array.from({ length: count }, (_, i) => i + 1)
    ]
  }, [calendarDate])

  const pageTitle = active

  const header = (
    <header className="topbar">
      <div className="crumb">
        <span>STUDY MANAGER</span>
        <b>/</b>
        {pageTitle}
      </div>

      <div className="top-actions">
        <span className="date-chip">
          {new Date().toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
          })}
        </span>
        <div className="avatar">S</div>
      </div>
    </header>
  )

  const card = (
    title: string,
    value: string,
    sub: string,
    icon: React.ReactNode
  ) => (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <strong>{value}</strong>
      <small>{sub}</small>
    </div>
  )

  // 대시보드
  function dashboard() {
    const available = todayTasks.filter(t => !t.done)
    return (
      <>
        <div className="welcome">
          <div>
            <div className="eyebrow">YOUR STUDY SPACE</div>
            <h1>오늘도 꾸준히, 한 걸음씩.</h1>
            <p>오늘의 학습 계획과 기록을 한눈에 확인하세요.</p>
          </div>

          <button className="primary" onClick={() => setActive('플래너')}>
            <CalendarDays size={17} /> 플래너 열기
          </button>
        </div>

        <div className="stats">
          {card('오늘 공부 시간', fmt(todayMinutes), '저장된 공부 기록', <Clock3 size={19} />)}
          {card('오늘의 일정', `${todayTasks.length}개`, '등록된 학습 일정', <CalendarDays size={19} />)}
          {card('관리 중인 교재', `${books.filter(b => !b.archived).length}권`, '보관 교재 제외', <BookMarked size={19} />)}
          {card('목표', `${goals.length}개`, '등록된 학습 목표', <Target size={19} />)}
        </div>
<div className="page-heading">
  <div>
    <h2>공부 타이머</h2>
    <p>학습 일정을 연결하고 공부 시간을 기록하세요.</p>
  </div>
</div>

<div className="timer-layout">
  <section className="panel timer-panel">
    <div className="timer-label">FOCUS TIME</div>

    <div className="timer-display">
      {fmt(Math.floor(seconds / 60))}:{String(seconds % 60).padStart(2, '0')}
    </div>

    <div className="timer-controls">
      <button className="primary round" onClick={() => setRunning(!running)}>
        {running ? <Pause size={18} /> : <Play size={18} />}
        {running ? '일시정지' : '시작'}
      </button>

      <button
        className="secondary round"
        onClick={() => {
          setRunning(false)
          setSeconds(0)
        }}
      >
        <Square size={16} /> 초기화
      </button>
    </div>
  </section>

  <section className="panel">
    <h3>학습 일정 연결</h3>

    <label className="stack-label">
      실행할 일정
      <select value={timerTask} onChange={e => setTimerTask(e.target.value)}>
        <option value="">일정을 선택하세요</option>
        {available.map(t => (
          <option key={t.id} value={t.id}>
            {t.start} · {t.subject} - {t.detail}
          </option>
        ))}
      </select>
    </label>

    <label className="stack-label">
      학습 메모
      <input
        value={timerNote}
        onChange={e => setTimerNote(e.target.value)}
        placeholder="선택 사항"
      />
    </label>

    <button className="primary full" onClick={saveTimer}>
      공부 기록 저장
    </button>
  </section>
</div>
        <div className="two-col">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h3>오늘의 일정</h3>
                <p>오늘 계획한 학습 일정입니다.</p>
              </div>
              <button className="primary" onClick={() => setActive('플래너')}>
  전체 보기 <ChevronRight size={15} />
</button>
            </div>

            {todayTasks.length
              ? todayTasks
                  .sort((a, b) => a.start.localeCompare(b.start))
                  .map(t => (
                    <div className="task-row" key={t.id}>
                      <div className="task-time">
                        {t.start}
                        <small>{t.end}</small>
                      </div>
                      <div className="task-mark" />
                      <div className="task-info">
                        <b>{t.detail}</b>
                        <span>{t.subject}</span>
                      </div>
                      <button
                        className={`check-btn ${t.done ? 'checked' : ''}`}
                        onClick={() =>
                          setTasks(old =>
                            old.map(x =>
                              x.id === t.id ? { ...x, done: !x.done } : x
                            )
                          )
                        }
                      >
                        {t.done ? <Check size={15} /> : ''}
                      </button>
                    </div>
                  ))
              : <div className="empty">아직 등록된 일정이 없습니다.</div>}
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h3>최근 공부 기록</h3>
                <p>타이머로 저장한 학습 기록입니다.</p>
              </div>
              <button className="primary" onClick={() => setActive('공부 기록')}>
  전체 보기 <ChevronRight size={15} />
</button>
            </div>

            {logs.slice(0, 5).length
              ? logs.slice(0, 5).map(l => (
                  <div className="log-row" key={l.id}>
                    <div className="log-dot" />
                    <div className="log-info">
                      <b>{l.detail}</b>
                      <span>{l.subject} · {l.date}</span>
                    </div>
                    <strong>{l.minutes}분</strong>
                  </div>
                ))
              : <div className="empty">저장된 공부 기록이 없습니다.</div>}
          </section>
        </div>
      </>
    )
  }

  // 플래너
  function planner() {
    const slots = Array.from({ length: 145 }, (_, i) => ({
      index: i,
      time: fmt(i * 10)
    }))

    const openSelectedSlots = () => {
      if (selectedSlots.length === 0) return

      const first = Math.min(...selectedSlots)
      const last = Math.max(...selectedSlots)

      setStart(slots[first].time)
      setEnd(slots[last + 1].time)

      setDetail('')
      setShowTask(true)
      setSelectedSlots([])
      setIsSelecting(false)

      dragStartRef.current = null
    }

    const selectSlot = (index: number) => {
      if (!isSelecting || dragStartRef.current === null) return

      if (index !== dragStartRef.current) {
        didDragRef.current = true
      }

      const first = dragStartRef.current
      const min = Math.min(first, index)
      const max = Math.max(first, index)

      setSelectedSlots(
        Array.from({ length: max - min + 1 }, (_, i) => min + i)
      )
    }

    return (
      <>
        <div className="page-heading">
          <div>
            <h1>일간 플래너</h1>
            <p>날짜를 선택하고 학습 일정을 관리하세요.</p>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              className="secondary"
              onClick={() => {
                const d = new Date(selectedDate + 'T00:00:00')
                d.setDate(d.getDate() - 1)
                setSelectedDate(d.toLocaleDateString('sv-SE'))
              }}
            >
              <ChevronLeft size={16} />
            </button>

            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              style={{
                padding: 8,
                borderRadius: 8,
                border: '1px solid #cbd5e1'
              }}
            />

            <button
              className="secondary"
              onClick={() => {
                const d = new Date(selectedDate + 'T00:00:00')
                d.setDate(d.getDate() + 1)
                setSelectedDate(d.toLocaleDateString('sv-SE'))
              }}
            >
              <ChevronRight size={16} />
            </button>

            <button
              className="secondary"
              onClick={() => setSelectedDate(today())}
            >
              오늘
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>{selectedDate} 시간표</h3>
              <p>시간 칸을 클릭하거나 드래그하여 일정을 선택하세요.</p>
            </div>
            <span className="today-label">{selectedDate}</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '48px repeat(6, minmax(0, 1fr))',
              columnGap: 0,
              rowGap: 5,
              userSelect: 'none'
            }}
            onMouseUp={() => {
              if (!isSelecting) return

              const dragged = didDragRef.current

              setIsSelecting(false)
              dragStartRef.current = null
              didDragRef.current = false

              if (dragged) {
                openSelectedSlots()
              }
            }}
          >
            <div />

            <div
              style={{
                gridColumn: '2 / 8',
                display: 'grid',
                gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
                height: 20,
                position: 'relative',
                overflow: 'visible'
              }}
            >
              {['10', '20', '30', '40', '50'].map((minute, index) => (
                <div
                  key={minute}
                  style={{
                    position: 'absolute',
                    left: `${(index + 1) * 100 / 6}%`,
                    transform: 'translateX(-50%)',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#64748b',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {minute}
                </div>
              ))}
            </div>

            {Array.from({ length: 24 }, (_, hour) => (
              <React.Fragment key={hour}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#64748b'
                  }}
                >
                  {String(hour).padStart(2, '0')}
                </div>

                {Array.from({ length: 6 }, (_, minute) => {
                  const index = hour * 6 + minute
                  const slot = slots[index]

                  const task = selectedDateTasks.find(
                    t => slot.time >= t.start && slot.time < t.end
                  )

                  const selected = selectedSlots.includes(index)

                  return (
                    <button
                      key={index}
                      type="button"
                      onMouseDown={e => {
                        if (e.button !== 0) return

                        if (task) {
                          setSelectedTask(task)
                          return
                        }

                        e.preventDefault()

                        didDragRef.current = false
                        dragStartRef.current = index

                        setIsSelecting(true)
                        setSelectedSlots([index])
                      }}
                      onMouseEnter={() => selectSlot(index)}
                      onClick={() => {
                        if (didDragRef.current) {
                          didDragRef.current = false
                          return
                        }

                        if (task) {
                          setSelectedTask(task)
                          return
                        }

                        setSelectedSlots([index])
                        setStart(slot.time)
                        setEnd(slots[index + 1].time)
                        setDetail('')
                        setShowTask(true)
                      }}
                      style={{
                        minWidth: 0,
                        minHeight: 48,
                        border: selected
                          ? '2px solid #475569'
                          : '1px solid #e2e8f0',
                        borderRadius: 6,
                        background: selected
                          ? '#cbd5e1'
                          : task
                            ? '#e2e8f0'
                            : '#ffffff',
                        color: '#475569',
                        fontSize: 10,
                        cursor: 'pointer',
                        padding: 4
                      }}
                      title={task
                        ? `${task.subject} - ${task.detail}`
                        : slot.time}
                    >
                      {task && minute === 0 && task.subject}
                    </button>
                  )
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </>
    )
  }

  // 교재 관리
  function booksPage() {
    const filtered = books.filter(b =>
      `${b.name} ${b.subject}`.toLowerCase().includes(query.toLowerCase())
    )

    return (
      <>
        <div className="page-heading">
          <div>
            <h1>교재 관리</h1>
            <p>교재별 단원과 소단원 완료 여부를 관리하세요.</p>
          </div>
        </div>

        <div className="panel form-panel">
          <h3>교재 추가</h3>

          <div className="form-grid">
            <label>
              교재명
              <input
                value={bookName}
                onChange={e => setBookName(e.target.value)}
                placeholder="교재 이름"
              />
            </label>

            <label>
              과목
              <select
                value={bookSubject}
                onChange={e => setBookSubject(e.target.value)}
              >
                {['국어', '수학', '영어', '물리학', '화학', '생명과학', '사회', '기타'].map(x =>
                  <option key={x}>{x}</option>
                )}
              </select>
            </label>

            <label>
              전체 단원 수
              <input
                type="number"
                min="1"
                value={chapters}
                onChange={e => {
                  const value = Number(e.target.value)
                  setChapters(value)
                  setSubchapterCounts(old =>
                    Array.from(
                      { length: Math.max(0, value) },
                      (_, i) => old[i] ?? 3
                    )
                  )
                }}
              />
            </label>

            <button className="primary align-end" onClick={addBook}>
              <Plus size={16} /> 교재 등록
            </button>
          </div>

          <div className="chapter-count-grid">
            {Array.from({ length: Math.max(0, chapters) }, (_, i) => (
              <label key={i}>
                {i + 1}단원 소단원 수
                <input
                  type="number"
                  min="1"
                  value={subchapterCounts[i] ?? 3}
                  onChange={e =>
                    setSubchapterCounts(old =>
                      old.map((v, n) =>
                        n === i ? Number(e.target.value) : v
                      )
                    )
                  }
                />
              </label>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>내 교재</h3>
              <p>{books.length}권 등록됨</p>
            </div>

            <div className="search">
              <Search size={15} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="교재 검색"
              />
            </div>
          </div>

          {filtered.map(b => (
            <div key={b.id}>
              <div className="book-row">
                <div className="book-cover">
                  <BookOpen size={23} />
                </div>

                <div className="book-main">
                  <b>{b.name}</b>
                  <span>{b.subject} · {b.chapters}단원</span>
                  <div className="progress">
                    <i style={{ width: `${b.progress}%` }} />
                  </div>
                </div>

                <strong>{b.progress}%</strong>

                <button
                  className="small-btn"
                  onClick={() =>
                    setExpandedBookId(old => old === b.id ? null : b.id)
                  }
                >
                  {expandedBookId === b.id ? '접기' : '소단원 관리'}
                </button>

                <button
                  className="icon-btn"
                  onClick={() => setBooks(old => old.filter(x => x.id !== b.id))}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {expandedBookId === b.id && (
                <div className="book-units">
                  {b.units ? (
                    b.units.map((unit, ui) => (
                      <div className="book-unit" key={ui}>
                        <b className="book-unit-title">{unit.name}</b>

                        <div className="book-subchapters">
                          {unit.subchapters.map((done, si) => (
                            <label className="book-subchapter" key={si}>
                              <input
                                type="checkbox"
                                checked={done}
                                onChange={() => {
                                  setBooks(old =>
                                    old.map(book => {
                                      if (book.id !== b.id || !book.units) {
                                        return book
                                      }

                                      const units = book.units.map((u, uIndex) =>
                                        uIndex !== ui
                                          ? u
                                          : {
                                              ...u,
                                              subchapters: u.subchapters.map(
                                                (v, sIndex) =>
                                                  sIndex === si ? !v : v
                                              )
                                            }
                                      )

                                      const total = units.reduce(
                                        (sum, u) => sum + u.subchapters.length,
                                        0
                                      )

                                      const completed = units.reduce(
                                        (sum, u) =>
                                          sum + u.subchapters.filter(Boolean).length,
                                        0
                                      )

                                      return {
                                        ...book,
                                        units,
                                        progress: total
                                          ? Math.round(completed / total * 100)
                                          : 0
                                      }
                                    })
                                  )
                                }}
                              />
                              소단원 {si + 1}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>기존 교재입니다. 소단원별 관리를 하려면 새로 등록해 주세요.</p>
                  )}
                </div>
              )}
            </div>
          ))}

          {!filtered.length && (
            <div className="empty">등록된 교재가 없습니다.</div>
          )}
        </div>
      </>
    )
  }

  // 공부 기록
  function records() {
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>공부 기록</h1>
            <p>타이머에서 저장한 학습 기록입니다.</p>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>학습 기록 목록</h3>
            <b>{logs.reduce((a, b) => a + b.minutes, 0)}분 누적</b>
          </div>

          {logs.map(l => (
            <div className="log-row" key={l.id}>
              <div className="log-dot" />
              <div className="log-info">
                <b>{l.detail}</b>
                <span>{l.subject} · {l.date}</span>
              </div>
              <strong>{l.minutes}분</strong>
            </div>
          ))}

          {!logs.length && (
            <div className="empty">아직 저장된 기록이 없습니다.</div>
          )}
        </div>
      </>
    )
  }

  // 월간 시간표
  function calendarPage() {
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>시간표</h1>
            <p>월간 달력에서 일정 등록 현황을 확인하세요.</p>
          </div>
        </div>

        <div className="panel calendar-panel">
          <div className="calendar-head">
            <button className="icon-btn" onClick={() => setMonthOffset(x => x - 1)}>
              <ChevronLeft />
            </button>

            <h2>
              {calendarDate.getFullYear()}년 {calendarDate.getMonth() + 1}월
            </h2>

            <button className="icon-btn" onClick={() => setMonthOffset(x => x + 1)}>
              <ChevronRight />
            </button>
          </div>

          <div className="calendar-grid">
            {['일', '월', '화', '수', '목', '금', '토'].map(d => (
              <b key={d}>{d}</b>
            ))}

            {calendarCells.map((d, i) => (
              <div
                className={`calendar-cell ${
                  d === Number(today().slice(-2)) && monthOffset === 0
                    ? 'current'
                    : ''
                }`}
                key={i}
              >
                {d || ''}
                {d === Number(today().slice(-2)) && monthOffset === 0
                  ? <small>오늘</small>
                  : null}
              </div>
            ))}
          </div>
        </div>
      </>
    )
  }

    // 내신 관리 및 모의고사 관리
  function examPage() {
    // 내신 관리
    if (active === '내신 관리') {
      const key = semesterKey(examGrade, examTerm)
      const currentSubjects = schoolSubjects[key] || []

      const currentRows = schoolGrades.filter(
        r => r.gradeLevel === examGrade && r.term === examTerm
      )

      const updateSubjectList = (next: string[]) => {
        setSchoolSubjects(old => ({
          ...old,
          [key]: next
        }))
      }

      const addSubject = () => {
        const name = newSchoolSubject.trim()

        if (!name) return alert('과목명을 입력해 주세요.')
        if (currentSubjects.includes(name)) {
          return alert('이미 등록된 과목입니다.')
        }

        updateSubjectList([...currentSubjects, name])

        setSchoolGrades(old => [
          ...old,
          {
            id: Date.now(),
            gradeLevel: examGrade,
            term: examTerm,
            subject: name,
            credits: '',
            rank: '',
            achievement: ''
          }
        ])

        setNewSchoolSubject('')
      }

      const renameSubject = (oldName: string) => {
        const next = prompt('새 과목명을 입력하세요.', oldName)

        if (next === null || !next.trim()) return

        const newName = next.trim()

        if (newName !== oldName && currentSubjects.includes(newName)) {
          return alert('이미 등록된 과목명입니다.')
        }

        updateSubjectList(
          currentSubjects.map(s => s === oldName ? newName : s)
        )

        setSchoolGrades(old =>
          old.map(r =>
            r.gradeLevel === examGrade &&
            r.term === examTerm &&
            r.subject === oldName
              ? { ...r, subject: newName }
              : r
          )
        )
      }

      const deleteSubject = (name: string) => {
        if (!confirm(`${name} 과목과 입력된 성적을 삭제할까요?`)) {
          return
        }

        updateSubjectList(currentSubjects.filter(s => s !== name))

        setSchoolGrades(old =>
          old.filter(r =>
            !(r.gradeLevel === examGrade &&
              r.term === examTerm &&
              r.subject === name)
          )
        )
      }

      const updateGrade = (
        id: number,
        field: 'credits' | 'rank' | 'achievement',
        value: string
      ) => {
        setSchoolGrades(old =>
          old.map(r => r.id === id ? { ...r, [field]: value } : r)
        )
      }

      return (
        <>
          <div className="page-heading">
            <div>
              <h1>내신 관리</h1>
              <p>학기별 과목과 성적을 입력하고 관리하세요.</p>
            </div>
          </div>

          <div className="panel form-panel">
            <h3>학기 선택</h3>

            <div className="form-grid">
              <label>
                학년
                <select
                  value={examGrade}
                  onChange={e => setExamGrade(e.target.value)}
                >
                  {['고1', '고2', '고3'].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label>
                학기
                <select
                  value={examTerm}
                  onChange={e => setExamTerm(e.target.value)}
                >
                  {['1학기', '2학기'].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="panel form-panel">
            <div className="panel-head">
              <div>
                <h3>{examGrade} {examTerm} 과목 관리</h3>
                <p>학기마다 실제 수강하는 과목을 직접 등록하세요.</p>
              </div>
              <span className="today-label">{currentSubjects.length}과목</span>
            </div>

            <div className="inline-form">
              <input
                value={newSchoolSubject}
                onChange={e => setNewSchoolSubject(e.target.value)}
                placeholder="새 과목명 입력"
                onKeyDown={e => {
                  if (e.key === 'Enter') addSubject()
                }}
              />

              <button className="primary" onClick={addSubject}>
                <Plus size={16} /> 과목 추가
              </button>
            </div>

            {currentSubjects.map(name => (
              <div className="log-row" key={name}>
                <div className="log-dot" />
                <div className="log-info">
                  <b>{name}</b>
                </div>

                <button
                  className="icon-btn"
                  onClick={() => renameSubject(name)}
                >
                  <Pencil size={15} />
                </button>

                <button
                  className="icon-btn"
                  onClick={() => deleteSubject(name)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <div className="panel">
            <h3>{examGrade} {examTerm} 성적 입력</h3>

            {currentRows.map(r => (
              <div className="log-row" key={r.id}>
                <div className="log-info">
                  <b>{r.subject}</b>
                </div>

                <input
                  type="number"
                  min="1"
                  value={r.credits}
                  placeholder="학점"
                  onChange={e =>
                    updateGrade(r.id, 'credits', e.target.value)
                  }
                  style={{ width: 80 }}
                />

                <select
                  value={r.rank}
                  onChange={e =>
                    updateGrade(r.id, 'rank', e.target.value)
                  }
                >
                  <option value="">등급</option>
                  {['1', '2', '3', '4', '5'].map(x => (
                    <option key={x} value={x}>{x}등급</option>
                  ))}
                </select>

                <select
                  value={r.achievement}
                  onChange={e =>
                    updateGrade(r.id, 'achievement', e.target.value)
                  }
                >
                  <option value="">성취도</option>
                  {['A', 'B', 'C', 'D', 'E'].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
            ))}

            {!currentRows.length && (
              <div className="empty">먼저 과목을 추가해 주세요.</div>
            )}
          </div>
        </>
      )
    }

    // 모의고사 관리
    const mockKey = `${mockGrade}-${mockMonth}`
    const currentSubjects = mockSubjects[mockKey] || []

    const currentMockRows = examRows.filter(
      r =>
        r.gradeLevel === mockGrade &&
        r.examMonth === mockMonth &&
        !r.grade
    )

    const addMockSubject = () => {
      const name = newMockSubject.trim()

      if (!name) return alert('과목명을 입력해 주세요.')
      if (currentSubjects.includes(name)) {
        return alert('이미 등록된 과목입니다.')
      }

      setMockSubjects(old => ({
        ...old,
        [mockKey]: [...(old[mockKey] || []), name]
      }))

      setNewMockSubject('')
    }

    const renameMockSubject = (oldName: string) => {
      const next = prompt('새 과목명을 입력하세요.', oldName)

      if (next === null || !next.trim()) return

      const newName = next.trim()

      if (newName !== oldName && currentSubjects.includes(newName)) {
        return alert('이미 등록된 과목입니다.')
      }

      setMockSubjects(old => ({
        ...old,
        [mockKey]: (old[mockKey] || []).map(
          s => s === oldName ? newName : s
        )
      }))

      setExamRows(old =>
        old.map(r =>
          r.gradeLevel === mockGrade &&
          r.examMonth === mockMonth &&
          r.subject === oldName
            ? { ...r, subject: newName }
            : r
        )
      )
    }

    const deleteMockSubject = (name: string) => {
      if (!confirm(`${name} 과목과 해당 성적을 삭제할까요?`)) {
        return
      }

      setMockSubjects(old => ({
        ...old,
        [mockKey]: (old[mockKey] || []).filter(s => s !== name)
      }))

      setExamRows(old =>
        old.filter(r =>
          !(
            r.gradeLevel === mockGrade &&
            r.examMonth === mockMonth &&
            r.subject === name
          )
        )
      )
    }

    const addMockScore = () => {
      if (!currentSubjects.length) {
        return alert('먼저 과목을 추가해 주세요.')
      }

      if (!examSubject || !examScore.trim()) {
        return alert('과목과 점수를 입력해 주세요.')
      }

      if (!currentSubjects.includes(examSubject)) {
        return alert('등록된 과목을 선택해 주세요.')
      }

      const alreadyExists = currentMockRows.some(
        r => r.subject === examSubject
      )

      if (alreadyExists) {
        return alert('해당 과목의 성적이 이미 등록되어 있습니다.')
      }

      setExamRows(old => [
        ...old,
        {
          id: Date.now(),
          name: `${mockMonth} 모의고사`,
          subject: examSubject,
          score: examScore.trim(),
          gradeLevel: mockGrade,
          examMonth: mockMonth
        }
      ])

      setExamScore('')
    }

    return (
      <>
        <div className="page-heading">
          <div>
            <h1>모의고사 관리</h1>
            <p>학년과 시험 월별로 과목 및 성적을 관리하세요.</p>
          </div>
        </div>

        <div className="panel form-panel">
          <h3>시험 선택</h3>

          <div className="form-grid">
            <label>
              학년
              <select
                value={mockGrade}
                onChange={e => setMockGrade(e.target.value)}
              >
                {['고1', '고2', '고3'].map(x => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              시험 월
              <select
                value={mockMonth}
                onChange={e => setMockMonth(e.target.value)}
              >
                {['3월', '6월', '9월', '11월'].map(x => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="panel form-panel">
          <div className="panel-head">
            <div>
              <h3>{mockGrade} {mockMonth} 모의고사 과목 관리</h3>
              <p>시험마다 실제 응시한 과목을 직접 등록하세요.</p>
            </div>

            <span className="today-label">
              {currentSubjects.length}과목
            </span>
          </div>

          <div className="inline-form">
            <input
              value={newMockSubject}
              onChange={e => setNewMockSubject(e.target.value)}
              placeholder="과목명 입력"
              onKeyDown={e => {
                if (e.key === 'Enter') addMockSubject()
              }}
            />

            <button className="primary" onClick={addMockSubject}>
              <Plus size={16} /> 과목 추가
            </button>
          </div>

          {currentSubjects.map(name => (
            <div className="log-row" key={name}>
              <div className="log-dot" />

              <div className="log-info">
                <b>{name}</b>
              </div>

              <button
                className="icon-btn"
                title="과목명 변경"
                onClick={() => renameMockSubject(name)}
              >
                <Pencil size={15} />
              </button>

              <button
                className="icon-btn"
                title="과목 삭제"
                onClick={() => deleteMockSubject(name)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}

          {!currentSubjects.length && (
            <div className="empty">이 시험에 등록된 과목이 없습니다.</div>
          )}
        </div>

        <div className="panel form-panel">
          <h3>성적 입력</h3>

          <div className="form-grid">
            <label>
              과목
              <select
                value={examSubject}
                onChange={e => setExamSubject(e.target.value)}
              >
                <option value="">과목 선택</option>
                {currentSubjects.map(x => (
                  <option key={x} value={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              점수 또는 등급
              <input
                value={examScore}
                onChange={e => setExamScore(e.target.value)}
                placeholder="예: 92점 또는 2등급"
              />
            </label>

            <button
              className="primary align-end"
              onClick={addMockScore}
            >
              <Plus size={16} /> 성적 저장
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>{mockGrade} {mockMonth} 시험 결과</h3>
              <p>선택한 시험에 저장된 과목별 성적입니다.</p>
            </div>

            <span className="today-label">
              {currentMockRows.length}과목 입력
            </span>
          </div>

          {currentMockRows.map(r => (
            <div className="log-row" key={r.id}>
              <div className="log-dot" />

              <div className="log-info">
                <b>{r.subject}</b>
                <span>{r.name}</span>
              </div>

              <strong>{r.score}</strong>

              <button
                className="icon-btn"
                title="성적 삭제"
                onClick={() => {
                  if (confirm(`${r.subject} 성적을 삭제할까요?`)) {
                    setExamRows(old =>
                      old.filter(x => x.id !== r.id)
                    )
                  }
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}

          {!currentMockRows.length && (
            <div className="empty">아직 입력된 성적이 없습니다.</div>
          )}
        </div>
      </>
    )
  }
  // 성적 분석
  function gradeAnalysisPage() {
    const rows = analysisGrade === '전체'
      ? validSchoolGrades
      : validSchoolGrades.filter(r => r.gradeLevel === analysisGrade)

    const rankAverage = weightedRank(rows)
    const achievementAverage = weightedAchievement(rows)
    const combinedAverage = combinedScore(rows)

    const totalCredits = rows.reduce(
      (sum, r) => sum + Number(r.credits),
      0
    )

    const gradeRows = ['고1', '고2', '고3'].map(grade => {
      const gradeData = validSchoolGrades.filter(
        r => r.gradeLevel === grade
      )

      return {
        grade,
        count: gradeData.length,
        credits: gradeData.reduce(
          (sum, r) => sum + Number(r.credits),
          0
        ),
        rank: weightedRank(gradeData),
        achievement: weightedAchievement(gradeData),
        combined: combinedScore(gradeData)
      }
    })

    const semesterRows = ['고1', '고2', '고3'].flatMap(grade =>
      ['1학기', '2학기'].map(term => {
        const semesterData = validSchoolGrades.filter(
          r => r.gradeLevel === grade && r.term === term
        )

        return {
          grade,
          term,
          count: semesterData.length,
          credits: semesterData.reduce(
            (sum, r) => sum + Number(r.credits),
            0
          ),
          rank: weightedRank(semesterData),
          achievement: weightedAchievement(semesterData),
          combined: combinedScore(semesterData)
        }
      })
    )

    const achievementCounts = ['A', 'B', 'C', 'D', 'E'].map(letter => ({
      letter,
      count: rows.filter(r => r.achievement === letter).length
    }))

    return (
      <>
        <div className="page-heading">
          <div>
            <h1>성적 분석</h1>
            <p>입력한 내신 성적을 학점 가중 방식으로 분석합니다.</p>
          </div>

          <select
            value={analysisGrade}
            onChange={e => setAnalysisGrade(e.target.value)}
            style={{
              padding: 10,
              border: '1px solid #cbd5e1',
              borderRadius: 8
            }}
          >
            <option value="전체">전체 학년</option>
            <option value="고1">고1</option>
            <option value="고2">고2</option>
            <option value="고3">고3</option>
          </select>
        </div>

        <div className="stats">
          {card(
            '학점 가중 등급 평균',
            averageText(rankAverage),
            '낮을수록 우수',
            <GraduationCap size={19} />
          )}

          {card(
            '성취도 환산 평균',
            achievementAverage === null
              ? '-'
              : `${achievementAverage.toFixed(2)} / 5`,
            'A=5, B=4, C=3, D=2, E=1',
            <Target size={19} />
          )}

          {card(
            '종합 환산 지표',
            combinedAverage === null
              ? '-'
              : `${combinedAverage.toFixed(2)} / 5`,
            '등급과 성취도 함께 반영',
            <ChartNoAxesCombined size={19} />
          )}

          {card(
            '총 이수 학점',
            `${totalCredits}`,
            '입력된 과목 기준',
            <BookOpen size={19} />
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>학기별 성적 분석</h3>
              <p>각 학기의 학점 가중 평균을 확인하세요.</p>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              minWidth: 650,
              borderCollapse: 'collapse',
              textAlign: 'left'
            }}>
              <thead>
                <tr style={{
                  background: '#f8fafc',
                  color: '#64748b',
                  fontSize: 13
                }}>
                  <th style={{ padding: 13 }}>학기</th>
                  <th style={{ padding: 13 }}>과목 수</th>
                  <th style={{ padding: 13 }}>이수 학점</th>
                  <th style={{ padding: 13 }}>등급 평균</th>
                  <th style={{ padding: 13 }}>성취도 평균</th>
                  <th style={{ padding: 13 }}>종합 지표</th>
                </tr>
              </thead>

              <tbody>
                {semesterRows
                  .filter(r =>
                    analysisGrade === '전체' ||
                    r.grade === analysisGrade
                  )
                  .map(r => (
                    <tr
                      key={`${r.grade}-${r.term}`}
                      style={{ borderTop: '1px solid #e2e8f0' }}
                    >
                      <td style={{ padding: 13, fontWeight: 700 }}>
                        {r.grade} {r.term}
                      </td>
                      <td style={{ padding: 13 }}>{r.count}</td>
                      <td style={{ padding: 13 }}>{r.credits}</td>
                      <td style={{ padding: 13 }}>
                        {averageText(r.rank)}
                      </td>
                      <td style={{ padding: 13 }}>
                        {r.achievement === null
                          ? '-'
                          : r.achievement.toFixed(2)}
                      </td>
                      <td style={{ padding: 13 }}>
                        {r.combined === null
                          ? '-'
                          : r.combined.toFixed(2)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>학년별 성적 분석</h3>
              <p>1학기와 2학기를 합산하여 계산합니다.</p>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              minWidth: 600,
              borderCollapse: 'collapse',
              textAlign: 'left'
            }}>
              <thead>
                <tr style={{
                  background: '#f8fafc',
                  color: '#64748b',
                  fontSize: 13
                }}>
                  <th style={{ padding: 13 }}>학년</th>
                  <th style={{ padding: 13 }}>과목 수</th>
                  <th style={{ padding: 13 }}>이수 학점</th>
                  <th style={{ padding: 13 }}>등급 평균</th>
                  <th style={{ padding: 13 }}>성취도 평균</th>
                  <th style={{ padding: 13 }}>종합 지표</th>
                </tr>
              </thead>

              <tbody>
                {gradeRows
                  .filter(r =>
                    analysisGrade === '전체' ||
                    r.grade === analysisGrade
                  )
                  .map(r => (
                    <tr
                      key={r.grade}
                      style={{ borderTop: '1px solid #e2e8f0' }}
                    >
                      <td style={{ padding: 13, fontWeight: 700 }}>
                        {r.grade}
                      </td>
                      <td style={{ padding: 13 }}>{r.count}</td>
                      <td style={{ padding: 13 }}>{r.credits}</td>
                      <td style={{ padding: 13 }}>
                        {averageText(r.rank)}
                      </td>
                      <td style={{ padding: 13 }}>
                        {r.achievement === null
                          ? '-'
                          : r.achievement.toFixed(2)}
                      </td>
                      <td style={{ padding: 13 }}>
                        {r.combined === null
                          ? '-'
                          : r.combined.toFixed(2)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>성취도 분포</h3>
              <p>선택한 범위의 성취도별 과목 수입니다.</p>
            </div>
          </div>

          {achievementCounts.map(item => (
            <div
              key={item.letter}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 0',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              <b style={{ width: 30 }}>{item.letter}</b>

              <div style={{
                flex: 1,
                height: 9,
                background: '#e2e8f0',
                borderRadius: 20,
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${rows.length ? item.count / rows.length * 100 : 0}%`,
                  height: '100%',
                  background: '#475569',
                  borderRadius: 20
                }} />
              </div>

              <span style={{ width: 55, textAlign: 'right' }}>
                {item.count}과목
              </span>
            </div>
          ))}

          {!rows.length && (
            <div className="empty">
              아직 분석할 내신 성적이 없습니다. 내신 관리에서 성적을 입력해 주세요.
            </div>
          )}
        </div>

        <div className="panel" style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{ marginBottom: 10 }}>분석 기준 안내</h3>

          <p style={{
            color: '#64748b',
            fontSize: 13,
            lineHeight: 1.8
          }}>
            등급 평균은 과목별 등급에 학점을 곱한 뒤 전체 학점으로 나누어 계산합니다.
            성취도 평균은 A=5, B=4, C=3, D=2, E=1로 환산하여 학점 가중 평균을 계산합니다.
            종합 지표는 등급을 역방향 점수로 환산한 값과 성취도 환산 점수의 평균입니다.
            이 지표들은 앱 자체 분석값이며 대학별 공식 학생부 환산점수와는 다릅니다.
          </p>
        </div>
      </>
    )
  }

  // 목표 관리
  function goalsPage() {
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>목표 관리</h1>
            <p>학습 목표를 등록하고 완료 여부를 관리하세요.</p>
          </div>
        </div>

        <div className="panel form-panel">
          <div className="inline-form">
            <input
              value={goalInput}
              onChange={e => setGoalInput(e.target.value)}
              placeholder="새로운 학습 목표 입력"
            />

            <button
              className="primary"
              onClick={() => {
                if (goalInput.trim()) {
                  setGoals(old => [...old, goalInput.trim()])
                  setGoalInput('')
                }
              }}
            >
              <Plus size={16} /> 목표 추가
            </button>
          </div>
        </div>

        <div className="panel">
          {goals.map((g, i) => (
            <div className="goal-row" key={i}>
              <Target size={18} />
              <span>{g}</span>
              <button
                className="icon-btn"
                onClick={() => setGoals(old => old.filter((_, n) => n !== i))}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}

          {!goals.length && (
            <div className="empty">등록된 목표가 없습니다.</div>
          )}
        </div>
      </>
    )
  }

  // 대학 목표
const universityGoalsPage = () => {
  const addUniversityGoal = () => {
  if (!universityInput.trim() || !departmentInput.trim()) {
    alert('대학명과 학과명을 입력해 주세요.')
    return
  }

  const newGoal: UniversityGoal = {
    id: Date.now(),
    university: universityInput.trim(),
    department: departmentInput.trim(),
    admissionType: admissionInput,
    memo: memoInput,
    preparations: [],
  }

  setUniversityGoals(old => [...old, newGoal])

  setUniversityInput('')
  setDepartmentInput('')
  setAdmissionInput('학생부종합')
  setMemoInput('')
}

  const deleteUniversityGoal = (id: number) => {
    if (!confirm('이 대학 목표를 삭제할까요?')) return
    setUniversityGoals(old => old.filter(goal => goal.id !== id))
  }

  const addPreparation = (goalId: number) => {
    const name = preparationInputs[goalId]?.trim()
    if (!name) return

    setUniversityGoals(old =>
      old.map(goal =>
        goal.id === goalId
          ? {
              ...goal,
              preparations: [
                ...goal.preparations,
                {
                  id: Date.now(),
                  name,
                  done: false,
                },
              ],
            }
          : goal
      )
    )

    setPreparationInputs(old => ({
      ...old,
      [goalId]: '',
    }))
  }

  const togglePreparation = (goalId: number, preparationId: number) => {
    setUniversityGoals(old =>
      old.map(goal =>
        goal.id === goalId
          ? {
              ...goal,
              preparations: goal.preparations.map(item =>
                item.id === preparationId
                  ? { ...item, done: !item.done }
                  : item
              ),
            }
          : goal
      )
    )
  }

  const deletePreparation = (goalId: number, preparationId: number) => {
    setUniversityGoals(old =>
      old.map(goal =>
        goal.id === goalId
          ? {
              ...goal,
              preparations: goal.preparations.filter(
                item => item.id !== preparationId
              ),
            }
          : goal
      )
    )
  }

  const totalPreparations = universityGoals.reduce(
    (sum, goal) => sum + goal.preparations.length,
    0
  )

  const completedPreparations = universityGoals.reduce(
    (sum, goal) =>
      sum + goal.preparations.filter(item => item.done).length,
    0
  )

  const progress =
    totalPreparations === 0
      ? 0
      : Math.round(completedPreparations / totalPreparations * 100)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>대학 목표</h1>
          <p>목표 대학과 학과를 설정하고 준비 과정을 관리하세요.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card">
          <h3>목표 대학</h3>
          <strong>{universityGoals.length}개</strong>
        </div>
        <div className="card">
          <h3>전체 준비 항목</h3>
          <strong>{totalPreparations}개</strong>
        </div>
        <div className="card">
          <h3>완료 항목</h3>
          <strong>{completedPreparations}개</strong>
        </div>
        <div className="card">
          <h3>전체 준비율</h3>
          <strong>{progress}%</strong>
        </div>
      </div>

      <div className="card">
        <h2>새 대학 목표 추가</h2>

        <div className="form-grid">
          <input
            placeholder="대학명"
            value={universityInput}
            onChange={e => setUniversityInput(e.target.value)}
          />

          <input
            placeholder="학과명"
            value={departmentInput}
            onChange={e => setDepartmentInput(e.target.value)}
          />

          <select
            value={admissionInput}
            onChange={e => setAdmissionInput(e.target.value)}
          >
            <option>학생부종합</option>
            <option>학생부교과</option>
            <option>정시</option>
            <option>논술</option>
            <option>기타</option>
          </select>

        </div>

        <button
  className="primary"
  type="button"
  onClick={addUniversityGoal}
>
  <Plus size={16} />
  대학 목표 추가
</button>
      </div>

      <div className="university-goal-list">
        {universityGoals.map(goal => {
          const done = goal.preparations.filter(item => item.done).length
          const total = goal.preparations.length
          const percent = total === 0 ? 0 : Math.round(done / total * 100)

          return (
            <div className="card" key={goal.id}>
              <div className="page-header">
                <div>
                  <h2>{goal.university}</h2>
                  <p>{goal.department}</p>
                </div>

                <button
                  type="button"
                  onClick={() => deleteUniversityGoal(goal.id)}
                >
                  삭제
                </button>
              </div>

              <p>전형: {goal.admissionType}</p>

              {goal.memo && <p>메모: {goal.memo}</p>}

              <h3>준비 항목</h3>

              <div className="progress">
                <div
                  className="progress-fill"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <p>{done}/{total} 완료 · {percent}%</p>

              {goal.preparations.map(item => (
                <div key={item.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() =>
                        togglePreparation(goal.id, item.id)
                      }
                    />
                    <span>{item.name}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      deletePreparation(goal.id, item.id)
                    }
                  >
                    삭제
                  </button>
                </div>
              ))}

              <div className="form-row">
                <input
                  placeholder="새 준비 항목"
                  value={preparationInputs[goal.id] || ''}
                  onChange={e =>
                    setPreparationInputs(old => ({
                      ...old,
                      [goal.id]: e.target.value,
                    }))
                  }
                  onKeyDown={e => {
                    if (e.key === 'Enter') addPreparation(goal.id)
                  }}
                />

                <button
                  type="button"
                  onClick={() => addPreparation(goal.id)}
                >
                  항목 추가
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

  // 과목 관리
  function subjectsPage() {
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>과목 관리</h1>
            <p>과목별 학습 현황을 확인하세요.</p>
          </div>
        </div>

        <div className="subject-grid">
          {['국어', '수학', '영어', '과학', '사회', '기타'].map(s => (
            <div className="subject-card" key={s}>
              <div className="subject-symbol">{s.slice(0, 1)}</div>
              <h3>{s}</h3>
              <span>교재 {books.filter(b => b.subject === s).length}권</span>
              <div className="subject-foot">
                오늘 일정 {todayTasks.filter(t => t.subject === s).length}개
              </div>
            </div>
          ))}
        </div>
      </>
    )
  }

    // AI 자동 분석
  function aiAnalysisPage() {
    const todayDate = new Date()
    const weekAgo = new Date()
    weekAgo.setDate(todayDate.getDate() - 6)

    const dateText = (date: string) => new Date(date + 'T00:00:00')

    const weeklyLogs = logs.filter(log => {
      const date = dateText(log.date)
      return date >= weekAgo && date <= todayDate
    })

    const weeklyTasks = tasks.filter(task => {
      const date = dateText(task.date)
      return date >= weekAgo && date <= todayDate
    })

    const totalMinutes = weeklyLogs.reduce(
      (sum, log) => sum + log.minutes, 0
    )

    const completedTasks = weeklyTasks.filter(task => task.done).length

    const completionRate = weeklyTasks.length
      ? Math.round(completedTasks / weeklyTasks.length * 100)
      : 0

    const subjectTimes = Object.entries(
      weeklyLogs.reduce((result, log) => {
        result[log.subject] = (result[log.subject] || 0) + log.minutes
        return result
      }, {} as Record<string, number>)
    ).sort((a, b) => b[1] - a[1])

    const gradeData = schoolGrades.filter(
      row => Number(row.rank) >= 1 && Number(row.rank) <= 5
    )

    const weakSubjects = Object.entries(
      gradeData.reduce((result, row) => {
        const rank = Number(row.rank)
        result[row.subject] = result[row.subject] || []
        result[row.subject].push(rank)
        return result
      }, {} as Record<string, number[]>)
    ).map(([subject, ranks]) => ({
      subject,
      average: ranks.reduce((a, b) => a + b, 0) / ranks.length
    })).sort((a, b) => b.average - a.average)

    // 모의고사 성적 분석
    const mockAnalysis = Object.entries(
      examRows.reduce((result, row) => {
        const score = Number(row.score)

        if (!row.subject || row.score.trim() === '' || !Number.isFinite(score)) {
          return result
        }

        result[row.subject] = result[row.subject] || []
        result[row.subject].push({
          score,
          gradeLevel: row.gradeLevel || '',
          examMonth: row.examMonth || ''
        })

        return result
      }, {} as Record<string, {
        score: number
        gradeLevel: string
        examMonth: string
      }[]>)
    ).map(([subject, records]) => {
      const sorted = [...records].sort((a, b) => {
        const gradeOrder = (value: string) =>
          Number(value.replace('고', '')) || 0

        return gradeOrder(a.gradeLevel) - gradeOrder(b.gradeLevel)
          || (Number(a.examMonth) || 0) - (Number(b.examMonth) || 0)
      })

      return {
        subject,
        average: records.reduce((sum, item) => sum + item.score, 0) / records.length,
        first: sorted[0].score,
        latest: sorted[sorted.length - 1].score,
        count: records.length
      }
    })

        // 대학 목표 연계 분석
    const universityAnalysis = universityGoals.map(goal => {
      const preparations = goal.preparations || []
      const completed = preparations.filter(item => item.done).length

      return {
        ...goal,
        preparationRate: preparations.length
          ? Math.round(completed / preparations.length * 100)
          : 0,
        preparationCount: preparations.length,
        completedCount: completed
      }
    })

    const validSchoolRanks = schoolGrades
      .map(row => Number(row.rank))
      .filter(rank => rank >= 1 && rank <= 5)

    const schoolAverage = validSchoolRanks.length
      ? validSchoolRanks.reduce((sum, rank) => sum + rank, 0) / validSchoolRanks.length
      : null

    const mockAverage = examRows
      .map(row => Number(row.score))
      .filter(score => Number.isFinite(score) && score >= 0)

    const overallMockAverage = mockAverage.length
      ? mockAverage.reduce((sum, score) => sum + score, 0) / mockAverage.length
      : null

    // 목표 대학·학과 맞춤형 준비 방향
    const universityDirections = universityGoals.map(goal => {
      const directions: string[] = []

      if (weakSubjects.length > 0) {
        directions.push(
          `${weakSubjects[0].subject} 과목의 성적을 우선적으로 보완하세요.`
        )
      }

      const unfinished = goal.preparations.filter(item => !item.done)

      if (unfinished.length > 0) {
        directions.push(
          `미완료 준비 항목인 '${unfinished[0].name}'부터 진행하세요.`
        )
      } else {
        directions.push(
          '등록된 준비 항목을 점검하고 새로운 준비 목표를 설정하세요.'
        )
      }

      directions.push(
        `${goal.department} 관련 전공 기초 개념과 탐구 활동을 꾸준히 준비하세요.`
      )

      return {
        id: goal.id,
        university: goal.university,
        department: goal.department,
        directions
      }
    })

    // 다음 주 과목별 공부 시간 추천
    const nextWeekRecommendations = subjectTimes.map(([subject, minutes]) => {
      const weak = weakSubjects.find(item => item.subject === subject)

      const weight = weak
        ? 1 + Math.max(0, weak.average - 1) * 0.15
        : 1

      return {
        subject,
        previousMinutes: minutes,
        weight
      }
    })

    const totalRecommendedMinutes = totalMinutes

    const totalWeight = nextWeekRecommendations.reduce(
      (sum, item) => sum + item.weight, 0
    )

    const nextWeekStudyPlan = nextWeekRecommendations.map(item => ({
      ...item,
      recommendedMinutes: totalWeight > 0
        ? Math.round(totalRecommendedMinutes * item.weight / totalWeight)
        : 0
    }))

        // 종합 학습 추천
    const recommendations: string[] = []

    // 1. 공부 기록 분석
    if (weeklyLogs.length === 0) {
      recommendations.push(
        '공부 기록을 입력해 주세요. 학습 시간과 과목별 투자 비율을 분석할 수 있습니다.'
      )
    } else if (subjectTimes.length > 0) {
      const leastStudied = [...subjectTimes].sort((a, b) => a[1] - b[1])[0]

      recommendations.push(
        `${subjectTimes[0][0]}에 가장 많은 시간을 투자하고 있습니다. ${leastStudied[0]}의 학습 시간도 점검해 보세요.`
      )
    }
       

    // 2. 플래너 달성률 분석
    if (weeklyTasks.length === 0) {
      recommendations.push(
        '플래너에 일정을 등록하면 계획 달성률을 분석할 수 있습니다.'
      )
    } else if (completionRate < 50) {
      recommendations.push(
        '플래너 달성률이 50% 미만입니다. 하루 학습 계획을 조금 줄이고 실천 가능한 일정부터 완성해 보세요.'
      )
    } else if (completionRate < 80) {
      recommendations.push(
        '플래너 달성률을 높이기 위해 미완료 일정의 원인을 점검하고 학습량을 조정해 보세요.'
      )
    } else {
      recommendations.push(
        '플래너 달성률이 양호합니다. 현재 학습 습관을 꾸준히 유지해 보세요.'
      )
    }

    // 3. 내신 성적 분석
    if (weakSubjects.length > 0) {
      const weakest = weakSubjects[0]

      recommendations.push(
        `${weakest.subject}의 평균 등급이 ${weakest.average.toFixed(2)}입니다. 해당 과목의 개념 학습과 오답 복습을 우선적으로 진행해 보세요.`
      )
    } else {
      recommendations.push(
        '내신 성적을 입력하면 취약 과목과 보완 학습 방향을 분석할 수 있습니다.'
      )
    }

    // 4. 모의고사 성적 분석
    if (mockAnalysis.length > 0) {
      const declining = mockAnalysis.filter(
        item => item.latest < item.first
      )

      if (declining.length > 0) {
        recommendations.push(
          `${declining.map(item => item.subject).join(', ')} 과목의 최근 점수가 최초 기록보다 낮습니다. 해당 과목의 오답 유형을 점검해 보세요.`
        )
      } else {
        recommendations.push(
          '모의고사 점수에서 최초 기록 대비 하락한 과목은 없습니다. 현재 학습 방법을 점검하며 꾸준히 실력을 쌓아 보세요.'
        )
      }
    } else {
      recommendations.push(
        '모의고사 성적을 입력하면 과목별 점수 변화에 따른 학습 방향을 제안합니다.'
      )
    }

    // 5. 교재 진행률 분석
    if (books.length > 0) {
      const unfinishedBooks = books.filter(
        book => !book.archived && book.progress < 100
      )

      if (unfinishedBooks.length > 0) {
        recommendations.push(
          `아직 완료하지 않은 교재가 ${unfinishedBooks.length}권 있습니다. 여러 교재를 동시에 진행하기보다 진행 중인 교재의 단원을 꾸준히 마무리해 보세요.`
        )
      } else {
        recommendations.push(
          '진행 중인 교재를 모두 완료했습니다. 다음 학습 교재를 계획해 보세요.'
        )
      }
    }

    if (weeklyTasks.length === 0) {
      recommendations.push('플래너에 일정을 등록하면 계획 달성률을 분석할 수 있습니다.')
    } else if (completionRate < 70) {
      recommendations.push('계획 달성률이 낮습니다. 하루 학습량을 조정해 보세요.')
    } else {
      recommendations.push('계획 달성률이 양호합니다. 현재 학습 습관을 유지해 보세요.')
    }

    if (weakSubjects.length > 0) {
      recommendations.push(
        `${weakSubjects[0].subject} 과목의 성적을 우선적으로 점검해 보세요.`
      )
    }

    const saveAnalysis = () => {
  const newRecord = {
    id: Date.now(),
    date: today(),
    studyMinutes: totalMinutes,
    completionRate,
    schoolAverage,
    mockAverage: overallMockAverage,
    recommendations: [...recommendations]
  }

  setAnalysisHistory(prev => [newRecord, ...prev])
  alert('분석 결과를 저장했습니다.')
}

    return (
      <>
        <div className="page-header">
  <div>
    <h1>AI 분석</h1>
    <p>저장된 학습 기록과 성적을 바탕으로 학습 현황을 분석합니다.</p>
  </div>

  <button className="primary" onClick={saveAnalysis}>
  <Save size={16} />
  분석 결과 저장
</button>
</div>

        <div className="stats">
          <div className="stat-card">
            <span>최근 7일 공부 시간</span>
            <strong>{Math.floor(totalMinutes / 60)}시간 {totalMinutes % 60}분</strong>
          </div>

          <div className="stat-card">
            <span>최근 7일 일정 달성률</span>
            <strong>{completionRate}%</strong>
          </div>

          <div className="stat-card">
            <span>최근 7일 공부 기록</span>
            <strong>{weeklyLogs.length}개</strong>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>과목별 공부 시간</h3>
          </div>

          {subjectTimes.length === 0 ? (
            <p className="empty">아직 분석할 공부 기록이 없습니다.</p>
          ) : (
            subjectTimes.map(([subject, minutes]) => (
              <div className="log-row" key={subject}>
                <div className="log-info">
                  <strong>{subject}</strong>
                  <span>{Math.floor(minutes / 60)}시간 {minutes % 60}분</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>성적 점검</h3>
          </div>

          {weakSubjects.length === 0 ? (
            <p className="empty">내신 성적을 입력하면 취약 과목을 분석합니다.</p>
          ) : (
            weakSubjects.map(item => (
              <div className="log-row" key={item.subject}>
                <div className="log-info">
                  <strong>{item.subject}</strong>
                  <span>평균 {item.average.toFixed(2)}등급</span>
                </div>
              </div>
            ))
          )}
        </div>

                <div className="panel">
          <div className="panel-head">
            <h3>모의고사 성적 분석</h3>
          </div>

          {mockAnalysis.length === 0 ? (
            <p className="empty">모의고사 성적을 입력하면 과목별 분석을 제공합니다.</p>
          ) : (
            mockAnalysis.map(item => (
              <div className="log-row" key={item.subject}>
                <div className="log-info">
                  <strong>{item.subject}</strong>
                  <span>
                    평균 {item.average.toFixed(1)}점 ·
                    최초 {item.first}점 ·
                    최근 {item.latest}점
                  </span>
                  <span>
                    {item.latest > item.first
                      ? `처음보다 ${item.latest - item.first}점 상승`
                      : item.latest < item.first
                      ? `처음보다 ${item.first - item.latest}점 하락`
                      : '처음과 최근 점수 동일'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

                <div className="panel">
          <div className="panel-head">
            <h3>대학 목표 연계 분석</h3>
          </div>

          <div className="stats">
            <div className="stat-card">
              <span>등록한 목표 대학</span>
              <strong>{universityGoals.length}개</strong>
            </div>

            <div className="stat-card">
              <span>현재 내신 평균</span>
              <strong>
                {schoolAverage !== null
                  ? `${schoolAverage.toFixed(2)}등급`
                  : '미입력'}
              </strong>
            </div>

            <div className="stat-card">
              <span>모의고사 평균</span>
              <strong>
                {overallMockAverage !== null
                  ? `${overallMockAverage.toFixed(1)}점`
                  : '미입력'}
              </strong>
            </div>
          </div>

          {universityAnalysis.length === 0 ? (
            <p className="empty">
              대학 목표 메뉴에서 희망 대학과 학과를 등록해 주세요.
            </p>
          ) : (
            universityAnalysis.map(goal => (
              <div className="log-row" key={goal.id}>
                <div className="log-info">
                  <strong>{goal.university} · {goal.department}</strong>

                  <span>
                    전형: {goal.admissionType || '미입력'}
                  </span>

                  <span>
                    준비 항목: {goal.completedCount}/{goal.preparationCount}개 완료
                  </span>

                  <div className="progress">
                    <div
                      className="progress-fill"
                      style={{ width: `${goal.preparationRate}%` }}
                    />
                  </div>

                  <span>준비 진행률 {goal.preparationRate}%</span>
                </div>
              </div>
            ))
          )}

          <p className="empty">
            ※ 현재 성적 평균은 입력된 자료의 단순 평균입니다.
            대학별 공식 환산 점수나 합격 가능성을 의미하지 않습니다.
          </p>
        </div>

                {/* 다음 주 공부 시간 추천 */}
        <div className="panel">
          <div className="panel-head">
            <h3>다음 주 과목별 공부 시간 추천</h3>
          </div>

          {nextWeekStudyPlan.length === 0 ? (
            <p className="empty">
              최근 7일간 공부 기록을 입력하면 다음 주 학습 시간을 추천합니다.
            </p>
          ) : (
            <>
              <p className="empty">
                최근 7일간의 공부 시간과 내신 성적을 바탕으로 배분했습니다.
              </p>

              {nextWeekStudyPlan.map(item => (
                <div className="log-row" key={item.subject}>
                  <div className="log-info">
                    <strong>{item.subject}</strong>

                    <span>
                      지난주: {Math.floor(item.previousMinutes / 60)}시간 {item.previousMinutes % 60}분
                    </span>

                    <span>
                      다음 주 추천: {Math.floor(item.recommendedMinutes / 60)}시간 {item.recommendedMinutes % 60}분
                    </span>

                    <div className="progress">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${totalRecommendedMinutes > 0
                            ? item.recommendedMinutes / totalRecommendedMinutes * 100
                            : 0}%`
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <strong>
                다음 주 총 추천 학습 시간: {Math.floor(
                  nextWeekStudyPlan.reduce(
                    (sum, item) => sum + item.recommendedMinutes, 0
                  ) / 60
                )}시간
              </strong>
            </>
          )}

          <p className="empty">
            ※ 실제 시간표에 자동 등록되지는 않으며 참고용 추천입니다.
          </p>
        </div>

                {/* 대학별 맞춤 준비 방향 */}
        <div className="panel">
          <div className="panel-head">
            <h3>목표 대학·학과 맞춤형 준비 방향</h3>
          </div>

          {universityDirections.length === 0 ? (
            <p className="empty">
              대학 목표 메뉴에서 희망 대학과 학과를 등록해 주세요.
            </p>
          ) : (
            universityDirections.map(goal => (
              <div className="log-row" key={goal.id}>
                <div className="log-info">
                  <strong>{goal.university} · {goal.department}</strong>

                  {goal.directions.map((direction, index) => (
                    <span key={index}>
                      {index + 1}. {direction}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}

          <p className="empty">
            ※ 대학별 공식 입시 결과가 아닌 학습 방향 추천입니다.
          </p>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h3>학습 추천</h3>
          </div>

          {recommendations.map((item, index) => (
            <div className="log-row" key={index}>
              <div className="log-info">
                <span>{index + 1}. {item}</span>
              </div>
            </div>
          ))}
        </div>

                {/* 이전 분석 기록 */}
        <div className="panel">
          <div className="panel-head">
            <h3>분석 기록 및 이전 결과 비교</h3>
          </div>

          {analysisHistory.length === 0 ? (
            <p className="empty">
              저장된 분석 기록이 없습니다. 분석 결과 저장 버튼을 눌러 주세요.
            </p>
          ) : (
            <>
              {analysisHistory.length >= 2 && (
                <div className="panel">
                  <h3>최근 분석 변화</h3>

                  <div className="log-row">
                    <div className="log-info">
                      <strong>공부 시간</strong>
                      <span>
                        {analysisHistory[0].studyMinutes >= analysisHistory[1].studyMinutes
                          ? `이전보다 ${analysisHistory[0].studyMinutes - analysisHistory[1].studyMinutes}분 증가`
                          : `이전보다 ${analysisHistory[1].studyMinutes - analysisHistory[0].studyMinutes}분 감소`}
                      </span>
                    </div>
                  </div>

                  <div className="log-row">
                    <div className="log-info">
                      <strong>플래너 달성률</strong>
                      <span>
                        {analysisHistory[0].completionRate - analysisHistory[1].completionRate > 0
                          ? `이전보다 ${analysisHistory[0].completionRate - analysisHistory[1].completionRate}%p 상승`
                          : `이전보다 ${Math.abs(analysisHistory[0].completionRate - analysisHistory[1].completionRate)}%p 하락 또는 동일`}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {analysisHistory.map((record: any) => (
                <div className="log-row" key={record.id}>
                  <div className="log-info">
                    <strong>{record.date} 분석</strong>

                    <span>
                      공부 시간: {Math.floor(record.studyMinutes / 60)}시간 {record.studyMinutes % 60}분
                    </span>

                    <span>
                      플래너 달성률: {record.completionRate}%
                    </span>

                    <span>
                      내신 평균: {record.schoolAverage !== null
                        ? `${record.schoolAverage.toFixed(2)}등급`
                        : '미입력'}
                    </span>

                    <span>
                      모의고사 평균: {record.mockAverage !== null
                        ? `${record.mockAverage.toFixed(1)}점`
                        : '미입력'}
                    </span>

                    <strong>당시 학습 추천</strong>

                    {record.recommendations.map((item: string, index: number) => (
                      <span key={index}>{index + 1}. {item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        <p className="empty">
          ※ 현재 분석은 앱에 저장된 데이터를 이용하는 자동 분석 기능입니다.
        </p>
      </>
    )
  }

  // 나머지 메뉴
  function simplePage() {
    const descriptions: Record<string, string> = {
      '통계': '공부 시간과 과목별 학습 현황을 확인합니다.',
      'AI 분석': '공부 기록과 목표를 바탕으로 학습 방향을 점검하는 공간입니다.',
      '변형 문제 생성': '학습 자료를 바탕으로 문제 제작 기능을 준비할 수 있는 공간입니다.',
      '설정': '앱의 기본 설정과 데이터 관리 기능입니다.'
    }

    return (
      <>
        <div className="page-heading">
          <div>
            <h1>{active}</h1>
            <p>{descriptions[active] || '학습 정보를 관리하는 공간입니다.'}</p>
          </div>
        </div>

        <div className="panel placeholder">
          <div className="placeholder-icon">
            <Sparkles size={25} />
          </div>

          <h3>{active} 화면</h3>
          <p>기본 화면이 준비되었습니다. 세부 기능은 다음 단계에서 연결할 수 있습니다.</p>

          {active === '설정' && (
            <button
              className="secondary"
              onClick={() => {
                if (confirm('저장된 앱 데이터를 모두 초기화할까요?')) {
                  localStorage.clear()
                  location.reload()
                }
              }}
            >
              전체 데이터 초기화
            </button>
          )}
        </div>
      </>
    )
  }

  const content =
    active === '대시보드' ? dashboard()
    : active === '플래너' ? planner()
    : active === '시간표' ? calendarPage()
    : active === '교재 관리' ? booksPage()
    : active === '공부 기록' ? records()
    : active === '내신 관리' || active === '모의고사 관리' ? examPage()
    : active === '성적 분석' ? gradeAnalysisPage()
    : active === '대학 목표' ? universityGoalsPage()
    : active === '목표 관리' ? goalsPage()
    : active === '과목 관리' ? subjectsPage()
    : active === 'AI 분석' ? aiAnalysisPage()
    : simplePage()

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="brand">
          <div className="brand-mark">S</div>
          {!collapsed && (
            <div>
              <b>STUDY MANAGER</b>
              <small>YOUR STUDY SPACE</small>
            </div>
          )}
        </div>

        <div className="side-caption">
          {!collapsed ? 'WORKSPACE' : ''}
        </div>

        <nav>
          {menus.map(([name, Icon]) => (
            <button
              key={name}
              className={`nav-item ${active === name ? 'active' : ''}`}
              onClick={() => setActive(name)}
              title={name}
            >
              <Icon size={18} />
              {!collapsed && <span>{name}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed
              ? <PanelLeftOpen size={18} />
              : <><PanelLeftClose size={18} /> 사이드바 접기</>}
          </button>
        </div>
      </aside>

      <main className="main-area">
        {header}

        <div className="page-content">
          {content}
        </div>

        <footer>
          STUDY MANAGER
          <span>꾸준한 학습을 위한 나만의 공간</span>
        </footer>
      </main>

      {/* 일정 등록 창 */}
      {showTask && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              setShowTask(false)
            }
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <h2>학습 일정 추가</h2>
                <p>{selectedDate} 플래너에 일정을 등록합니다.</p>
              </div>

              <button className="icon-btn" onClick={() => setShowTask(false)}>
                <X />
              </button>
            </div>

            <div className="modal-form">
              <label>
                과목
                <select
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                >
                  {['국어', '수학', '영어', '과학', '사회', '기타'].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label>
                학습 내용
                <input
                  value={detail}
                  onChange={e => setDetail(e.target.value)}
                  placeholder="예: 기하 - 이차곡선"
                />
              </label>

              <div className="form-grid two">
                <label>
                  시작 시간
                  <input
                    type="time"
                    value={start}
                    onChange={e => setStart(e.target.value)}
                  />
                </label>

                <label>
                  종료 시간
                  <input
                    type="time"
                    value={end}
                    onChange={e => setEnd(e.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="modal-actions">
              <button className="secondary" onClick={() => setShowTask(false)}>
                취소
              </button>

              <button className="primary" onClick={addTask}>
                일정 등록
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 일정 상세 창 */}
      {selectedTask !== null && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              setSelectedTask(null)
            }
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <h2>일정 상세 정보</h2>
                <p>{selectedTask.date}</p>
              </div>

              <button
                className="icon-btn"
                onClick={() => setSelectedTask(null)}
              >
                <X />
              </button>
            </div>

            <div className="modal-form">
              <label>
                과목
                <input value={selectedTask.subject} readOnly />
              </label>

              <label>
                학습 내용
                <input value={selectedTask.detail} readOnly />
              </label>

              <div className="form-grid two">
                <label>
                  시작 시간
                  <input value={selectedTask.start} readOnly />
                </label>

                <label>
                  종료 시간
                  <input value={selectedTask.end} readOnly />
                </label>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setSelectedTask(null)}
              >
                취소
              </button>

              <button
                type="button"
                className="primary"
                style={{
                  background: '#dc2626',
                  borderColor: '#dc2626',
                  color: '#ffffff'
                }}
                onClick={() => deleteTask(selectedTask.id)}
              >
                <Trash2 size={16} />
                일정 삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Film,
  MapPin,
  Search,
  Ticket,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { calculateTicketTotal, TICKET_PRICE } from "@/lib/booking";

type Movie = {
  title: string;
  genre: string;
  tagline: string;
  image: string;
  showtimes: string[];
};

type BookingStep = "showtime" | "seats" | "details" | "confirmed";

const movies: Movie[] = [
  {
    title: "Orbit Senja",
    genre: "Sci-fi · Drama",
    tagline: "Satu perjalanan jauh, satu rumah yang dirindukan.",
    image: "/poster-orbit-senja.webp",
    showtimes: ["12.35", "15.20", "19.45"],
  },
  {
    title: "Hujan Terakhir",
    genre: "Drama · Romansa",
    tagline: "Kadang, pertemuan datang saat hujan reda.",
    image: "/poster-hujan-terakhir.webp",
    showtimes: ["12.10", "17.00", "20.15"],
  },
  {
    title: "Pulang ke Utara",
    genre: "Petualangan · Drama",
    tagline: "Sebuah jalan pulang melewati lautan awan.",
    image: "/poster-pulang-utara.webp",
    showtimes: ["10.45", "14.15", "18.30"],
  },
  {
    title: "Ruang Sunyi",
    genre: "Misteri · Thriller",
    tagline: "Di lorong itu, tak semua pintu menuju keluar.",
    image: "/poster-ruang-sunyi.webp",
    showtimes: ["13.00", "16.40", "21.10"],
  },
];

const cinemas = [
  "Layar Sudirman",
  "Layar Kemang",
  "Layar Braga · Bandung",
];

const dates = ["Hari ini", "Besok", "Lusa"];
const seatRows = ["A", "B", "C", "D", "E"];
const reservedSeats = new Set(["A3", "B6", "C2", "D7", "E4"]);

const formatPrice = (amount: number) =>
  `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Layar — Cari Film & Pesan Tiket" },
      {
        name: "description",
        content:
          "Pilih film, jadwal, dan kursi bioskop dalam satu alur pemesanan yang mudah.",
      },
      { property: "og:title", content: "Layar — Cari Film & Pesan Tiket" },
      {
        property: "og:description",
        content:
          "Temukan film, pilih jadwal, lalu tentukan kursi favoritmu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [search, setSearch] = useState("");
  const [selectedCinema, setSelectedCinema] = useState("Layar Sudirman");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedDate, setSelectedDate] = useState("Hari ini");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [step, setStep] = useState<BookingStep>("showtime");
  const [bookingCode, setBookingCode] = useState("");

  const visibleMovies = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("id-ID");
    if (!term) return movies;
    return movies.filter((movie) =>
      `${movie.title} ${movie.genre}`.toLocaleLowerCase("id-ID").includes(term),
    );
  }, [search]);

  const total = calculateTicketTotal(selectedSeats.length);

  const openBooking = (movie: Movie) => {
    setSelectedMovie(movie);
    setSelectedDate("Hari ini");
    setSelectedTime("");
    setSelectedSeats([]);
    setBookingCode("");
    setStep("showtime");
  };

  const closeBooking = () => {
    setSelectedMovie(null);
    setSelectedSeats([]);
    setSelectedTime("");
    setBookingCode("");
  };

  const toggleSeat = (seat: string) => {
    if (reservedSeats.has(seat)) return;
    setSelectedSeats((current) =>
      current.includes(seat)
        ? current.filter((item) => item !== seat)
        : [...current, seat],
    );
  };

  const handleBookingOpenChange = (open: boolean) => {
    if (!open) closeBooking();
  };

  const handleGuestSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBookingCode(`LYR-${Math.floor(100000 + Math.random() * 900000)}`);
    setStep("confirmed");
  };

  return (
    <div className="cinema-app">
      <header className="site-header">
        <div className="page-shell site-header-inner">
          <a className="brand" href="#top" aria-label="Layar, ke halaman atas">
            <span className="brand-icon" aria-hidden="true">
              <Ticket size={17} strokeWidth={2.2} />
            </span>
            <span>layar<span className="brand-dot">.</span></span>
          </a>

          <nav className="main-nav" aria-label="Navigasi utama">
            <a href="#movies">Film</a>
            <a href="#cinema">Bioskop</a>
            <a href="#how-to">Cara pesan</a>
          </nav>

          <a className="header-cta" href="#movies">
            Cari tiket <ArrowRight size={15} />
          </a>
        </div>
      </header>

      <main id="top">
        <section className="page-shell hero-section" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow"><span /> WAKTUNYA MENONTON</div>
            <h1 id="hero-title">
              Pilih film.
              <br />
              Siapkan <em>kursimu.</em>
            </h1>
            <p className="hero-description">
              Temukan cerita yang kamu suka, pilih jadwal, lalu duduk nyaman di
              kursi favoritmu.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#movies">
                Lihat film tayang <ArrowRight size={16} />
              </a>
              <a className="button button-quiet" href="#how-to">
                Cara pesan
              </a>
            </div>
            <div className="hero-footnote">
              <span className="hero-footnote-line" />
              <span>IDE UNTUK MALAM INI</span>
              <span className="hero-footnote-title">Orbit Senja</span>
            </div>
          </div>

          <div className="hero-visual" aria-label="Film pilihan Orbit Senja">
            <div className="hero-orbit hero-orbit-one" />
            <div className="hero-orbit hero-orbit-two" />
            <div className="hero-poster-wrap">
              <img
                className="hero-poster"
                src="/poster-orbit-senja.webp"
                alt="Astronot melihat bulan di atas kota pada malam hari"
                fetchPriority="high"
              />
              <div className="hero-poster-shade" />
              <div className="hero-poster-caption">
                <span>FILM PILIHAN</span>
                <strong>Orbit Senja</strong>
                <small>Sci-fi · Drama</small>
              </div>
            </div>
            <div className="hero-stamp">
              <Ticket size={16} />
              <span>TINGGAL PILIH<br />DAN NIKMATI</span>
            </div>
          </div>
        </section>

        <section className="page-shell finder-section" id="cinema" aria-label="Pencarian film dan bioskop">
          <div className="finder-intro">
            <span className="finder-icon"><MapPin size={17} /></span>
            <div>
              <span className="field-caption">BIOSKOP PILIHAN</span>
              <label className="visually-hidden" htmlFor="cinema-select">Pilih bioskop</label>
              <select
                id="cinema-select"
                className="cinema-select"
                value={selectedCinema}
                onChange={(event) => setSelectedCinema(event.target.value)}
              >
                {cinemas.map((cinema) => <option key={cinema}>{cinema}</option>)}
              </select>
            </div>
          </div>
          <div className="finder-divider" />
          <div className="finder-prompt">
            <span className="field-caption">SIAP MENONTON?</span>
            <span>Pilih film, jadwal, dan kursi.</span>
          </div>
          <a className="finder-action" href="#movies" aria-label="Cari film">
            <ArrowRight size={19} />
          </a>
        </section>

        <section className="page-shell movies-section" id="movies" aria-labelledby="movies-title">
          <div className="section-heading">
            <div>
              <div className="eyebrow eyebrow-subtle"><span /> PILIHAN UNTUKMU</div>
              <h2 id="movies-title">Film yang sedang <em>diputar.</em></h2>
            </div>
            <label className="search-box">
              <Search size={17} aria-hidden="true" />
              <span className="visually-hidden">Cari film</span>
              <input
                aria-label="Cari film"
                type="search"
                placeholder="Cari judul atau genre"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          {visibleMovies.length > 0 ? (
            <div className="movie-grid">
              {visibleMovies.map((movie, index) => (
                <article className="movie-card" key={movie.title}>
                  <button
                    className={`movie-poster movie-poster-${index + 1}`}
                    type="button"
                    onClick={() => openBooking(movie)}
                    aria-label={`Pilih jadwal ${movie.title}`}
                  >
                    <img src={movie.image} alt={`Poster film ${movie.title}`} loading="lazy" />
                    <span className="poster-tint" />
                    <span className="poster-chip"><Film size={12} /> JADWAL TERSEDIA</span>
                    <span className="poster-title">{movie.title}</span>
                  </button>
                  <div className="movie-card-info">
                    <div className="movie-title-block">
                      <h3>{movie.title}</h3>
                      <p>{movie.genre}</p>
                    </div>
                    <span className="movie-price">Mulai {formatPrice(TICKET_PRICE)}</span>
                    <button
                      className="movie-book-button"
                      type="button"
                      onClick={() => openBooking(movie)}
                      aria-label={`Pesan tiket ${movie.title}`}
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-search" role="status">
              <Search size={20} />
              <span>Belum ada film yang cocok. Coba judul atau genre lain.</span>
            </div>
          )}
          <p className="section-note">Pilih poster atau tombol panah untuk melihat jadwal.</p>
        </section>

        <section className="how-section" id="how-to" aria-labelledby="how-title">
          <div className="page-shell how-inner">
            <div className="how-heading">
              <div className="eyebrow eyebrow-subtle"><span /> SESIMPLE ITU</div>
              <h2 id="how-title">Dari pilih film<br />sampai <em>lampu redup.</em></h2>
            </div>
            <ol className="how-steps">
              <li>
                <span className="step-number">01</span>
                <CalendarDays size={21} />
                <strong>Pilih jadwal</strong>
                <span>Tentukan hari dan jam tayang.</span>
              </li>
              <li>
                <span className="step-number">02</span>
                <Ticket size={21} />
                <strong>Pilih kursi</strong>
                <span>Temukan tempat duduk favoritmu.</span>
              </li>
              <li>
                <span className="step-number">03</span>
                <Check size={21} />
                <strong>Siap menonton</strong>
                <span>Periksa ringkasan pesananmu.</span>
              </li>
            </ol>
          </div>
        </section>
      </main>

      <footer className="page-shell site-footer">
        <a className="brand footer-brand" href="#top">
          <span className="brand-icon" aria-hidden="true"><Ticket size={15} /></span>
          <span>layar<span className="brand-dot">.</span></span>
        </a>
        <p>Film, bioskop, jadwal, dan harga di halaman ini adalah data contoh.</p>
        <span className="footer-mark">SELAMAT MENONTON <span>✦</span></span>
      </footer>

      <Dialog open={selectedMovie !== null} onOpenChange={handleBookingOpenChange}>
        {selectedMovie && (
          <DialogContent className="booking-dialog">
            <DialogHeader className="booking-dialog-header">
              <div className="booking-heading-copy">
                <span className="dialog-eyebrow">
                  {step === "confirmed" ? "SIMULASI BOOKING" : "PESAN TIKET"}
                </span>
                <DialogTitle className="dialog-title">
                  {step === "showtime" && "Pilih jadwal tayang"}
                  {step === "seats" && "Pilih kursi favoritmu"}
                  {step === "details" && "Periksa pesananmu"}
                  {step === "confirmed" && "Selesai untuk sekarang."}
                </DialogTitle>
                <DialogDescription className="dialog-description">
                  {selectedMovie.title} <span>·</span> {selectedMovie.genre}
                </DialogDescription>
              </div>
              <div className="dialog-film-thumb">
                <img src={selectedMovie.image} alt="" />
              </div>
            </DialogHeader>

            {step !== "confirmed" && (
              <div className="booking-progress" aria-label="Tahap pemesanan">
                {["showtime", "seats", "details"].map((item, index) => (
                  <span
                    key={item}
                    className={`progress-step ${step === item ? "is-current" : ""} ${
                      ["showtime", "seats", "details"].indexOf(step) > index ? "is-done" : ""
                    }`}
                  >
                    <span>{index + 1}</span>
                    {item === "showtime" ? "Jadwal" : item === "seats" ? "Kursi" : "Data"}
                  </span>
                ))}
              </div>
            )}

            {step === "showtime" && (
              <div className="booking-panel">
                <label className="dialog-label" htmlFor="booking-cinema">Pilih bioskop</label>
                <div className="dialog-select-wrap">
                  <MapPin size={16} />
                  <select
                    id="booking-cinema"
                    className="dialog-select"
                    value={selectedCinema}
                    onChange={(event) => setSelectedCinema(event.target.value)}
                  >
                    {cinemas.map((cinema) => <option key={cinema}>{cinema}</option>)}
                  </select>
                </div>

                <span className="dialog-label date-label">Pilih hari</span>
                <div className="date-options" role="group" aria-label="Pilih hari">
                  {dates.map((date) => (
                    <button
                      className={`date-option ${selectedDate === date ? "is-selected" : ""}`}
                      type="button"
                      key={date}
                      onClick={() => setSelectedDate(date)}
                      aria-pressed={selectedDate === date}
                    >
                      {date}
                    </button>
                  ))}
                </div>

                <div className="showtime-heading">
                  <span className="dialog-label">Jam tayang</span>
                  <span className="sample-tag"><Clock3 size={12} /> Jadwal contoh</span>
                </div>
                <div className="showtime-options">
                  {selectedMovie.showtimes.map((time) => (
                    <button
                      className="showtime-option"
                      type="button"
                      key={time}
                      onClick={() => {
                        setSelectedTime(time);
                        setStep("seats");
                      }}
                    >
                      {time}
                      <span>{selectedDate}</span>
                    </button>
                  ))}
                </div>
                <div className="dialog-location-note"><MapPin size={14} /> {selectedCinema}</div>
              </div>
            )}

            {step === "seats" && (
              <div className="booking-panel seat-panel">
                <div className="screen-label"><span /> LAYAR BIOSKOP <span /></div>
                <div className="seat-map" role="group" aria-label="Pilih kursi">
                  {seatRows.map((row) => (
                    <div className="seat-row" key={row} role="group" aria-label={`Baris ${row}`}>
                      <span className="seat-row-label">{row}</span>
                      {Array.from({ length: 8 }, (_, index) => {
                        const seat = `${row}${index + 1}`;
                        const unavailable = reservedSeats.has(seat);
                        const selected = selectedSeats.includes(seat);
                        return (
                          <button
                            className={`seat ${unavailable ? "is-unavailable" : ""} ${selected ? "is-selected" : ""}`}
                            key={seat}
                            type="button"
                            aria-label={`Kursi ${seat}${unavailable ? ", tidak tersedia" : ""}`}
                            aria-pressed={selected}
                            disabled={unavailable}
                            onClick={() => toggleSeat(seat)}
                          >
                            {index + 1}
                          </button>
                        );
                      })}
                      <span className="seat-row-label">{row}</span>
                    </div>
                  ))}
                </div>
                <div className="seat-legend">
                  <span><i className="legend-seat" /> Tersedia</span>
                  <span><i className="legend-seat legend-seat-selected" /> Dipilih</span>
                  <span><i className="legend-seat legend-seat-unavailable" /> Terisi</span>
                </div>

                <div className="booking-summary-bar">
                  <div>
                    <span className="summary-caption">KURSI DIPILIH</span>
                    <strong aria-live="polite">{selectedSeats.length ? selectedSeats.join(", ") : "Belum ada"}</strong>
                  </div>
                  <div className="summary-total">
                    <span className="summary-caption">TOTAL · HARGA CONTOH</span>
                    <strong>{formatPrice(total)}</strong>
                  </div>
                </div>
                <div className="dialog-actions">
                  <button className="back-button" type="button" onClick={() => setStep("showtime")}>
                    <ArrowLeft size={15} /> Kembali
                  </button>
                  <button
                    className="button button-primary dialog-next"
                    type="button"
                    disabled={selectedSeats.length === 0}
                    onClick={() => setStep("details")}
                  >
                    Lanjutkan <ArrowRight size={15} />
                  </button>
                </div>
                {selectedSeats.length === 0 && <p className="inline-hint">Pilih setidaknya satu kursi untuk melanjutkan.</p>}
              </div>
            )}

            {step === "details" && (
              <form className="booking-panel guest-form" onSubmit={handleGuestSubmit}>
                <div className="order-summary">
                  <img src={selectedMovie.image} alt="" />
                  <div>
                    <strong>{selectedMovie.title}</strong>
                    <span>{selectedCinema}</span>
                    <span>{selectedDate} · {selectedTime}</span>
                    <span>Kursi {selectedSeats.join(", ")}</span>
                  </div>
                  <b>{formatPrice(total)}</b>
                </div>
                <p className="demo-notice">
                  Isi ini hanya untuk melihat contoh konfirmasi. Data tidak disimpan atau dikirim.
                </p>
                <label className="dialog-label" htmlFor="guest-name">Nama</label>
                <input id="guest-name" className="guest-input" name="name" autoComplete="name" placeholder="Nama lengkap" required />
                <label className="dialog-label" htmlFor="guest-email">Email</label>
                <input id="guest-email" className="guest-input" name="email" type="email" autoComplete="email" placeholder="nama@email.com" required />
                <div className="dialog-actions">
                  <button className="back-button" type="button" onClick={() => setStep("seats")}>
                    <ArrowLeft size={15} /> Kembali
                  </button>
                  <button className="button button-primary dialog-next" type="submit">
                    Lihat konfirmasi <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            )}

            {step === "confirmed" && (
              <div className="booking-panel confirmation-panel">
                <span className="confirmation-check"><Check size={25} /></span>
                <p className="confirmation-kicker">SIMULASI SELESAI</p>
                <h3>Terima kasih sudah mencoba.</h3>
                <p className="confirmation-copy">
                  Ini hanya contoh alur booking. Tiket belum dipesan, pembayaran belum diproses,
                  dan data belum tersimpan.
                </p>
                <div className="confirmation-ticket">
                  <div><span>KODE CONTOH</span><strong>{bookingCode}</strong></div>
                  <div><span>FILM</span><strong>{selectedMovie.title}</strong></div>
                  <div><span>BIOSKOP & JADWAL</span><strong>{selectedCinema} · {selectedDate}, {selectedTime}</strong></div>
                  <div><span>KURSI</span><strong>{selectedSeats.join(", ")}</strong></div>
                  <div><span>TOTAL CONTOH</span><strong>{formatPrice(total)}</strong></div>
                </div>
                <button className="button button-primary confirmation-close" type="button" onClick={closeBooking}>
                  Kembali ke daftar film <ArrowRight size={15} />
                </button>
              </div>
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
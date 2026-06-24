export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="bg-blue-950 text-blue-200 mt-auto">
            <div className="container mx-auto px-4 py-6">

               
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-blue-800 pb-4 mb-4">
                    <div>
                        <h4 className="text-white font-bold text-sm">HR Management System</h4>
                        <p className="text-blue-400 text-xs mt-0.5">Streamlining HR operations efficiently.</p>
                    </div>

                    <div className="flex gap-4 text-sm">
                        <span className="flex items-center gap-1.5 text-blue-300">
                            <i className="fa-solid fa-shield-halved text-blue-400"></i>
                            Secure & Reliable
                        </span>
                        <span className="flex items-center gap-1.5 text-blue-300">
                            <i className="fa-solid fa-database text-blue-400"></i>
                            Data Protected
                        </span>
                        <span className="flex items-center gap-1.5 text-blue-300">
                            <i className="fa-solid fa-clock text-blue-400"></i>
                            Always Available
                        </span>
                    </div>
                </div>

                
                <p className="text-center text-xs text-blue-400">
                    © {year} HR Management System. All Rights Reserved.
                </p>
            </div>
        </footer>
    );
}

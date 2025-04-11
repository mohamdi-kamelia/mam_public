function EntityBanner() {
    return (
        <div className="relative h-[260px] sm:h-[100px] overflow-hidden">
            <img
                src="/images/Entity_background.png"
                alt="Bannière"
                className="absolute inset-0 w-full h-full object-cover z-0"
            />

            <div className="absolute inset-0 backdrop-blur-lg z-10" />

            <div className="relative z-20 flex flex-col sm:flex-row items-center justify-around h-full px-6 py-4 text-white gap-6">
                {/* Logo Plateforme */}
                <div className="flex items-center justify-center">
                    <img
                        src="/logo/logo_atelier.png"
                        alt="Logo Plateforme"
                        className="max-h-25 sm:max-h-20 object-contain"
                    />
                </div>

                {/* Logo Ordisys */}
                <div className="flex items-center justify-center">
                    <img
                        src="/logo/logo-ordisys.png"
                        alt="Logo Ordisys"
                        className="max-h-24 sm:max-h-17 object-contain"
                    />
                </div>
            </div>
        </div>
    );
}
export default EntityBanner;
'use client'

import { useLanguage } from '@/contexts/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="w-full pt-4 pb-4 border-t dark:border-gray-800 border-gray-200 dark:bg-gray-900 bg-gray-50">
      <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row items-center justify-center md:justify-between gap-4 md:gap-0">
        {/* T Logo */}
        <div className="flex-shrink-0 md:flex-shrink-0">
          <svg
            width="24"
            height="24"
            viewBox="0 0 130 143"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            xmlnsXlink="http://www.w3.org/1999/xlink"
            className="h-5 w-5 text-black dark:text-[#ffff00]"
            role="img"
          >
            <title>Dispatch Logo</title>
            <g id="Page-1" stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
              <g id="Tollerud Monogram" transform="translate(-86.000000, -109.000000)" fill="currentColor">
                <g id="Group-2" transform="translate(32.000000, 55.000000)">
                  <g id="Group" transform="translate(54.000000, 54.000000)">
                    <path
                      d="M82.4839273,140.272626 L95.1738252,140.272626 L95.1738252,143 L34.8114657,143 L34.8114657,140.272626 L47.5013636,140.272626 L47.5013636,28.2924381 C40.1277806,26.4177752 32.9252955,25.2241422 26.4088393,25.2241422 C12.1757856,25.2241422 4.11617359,34.5982703 4.11617359,39.8821508 C4.11617359,40.9049161 4.63028596,41.5867596 5.65932936,41.5867596 C7.20248513,41.5867596 7.37440169,40.3931266 8.06043062,38.8593855 C10.4615319,33.575505 15.6059302,31.5307881 20.4073141,31.5307881 C29.152955,31.5307881 35.1552988,38.5184637 35.1552988,47.2107482 C35.1552988,56.2447681 28.8107592,62.8907084 18.0070315,62.8907084 C7.5454996,62.891522 0,53.6882617 0,43.8023442 C0,30.8497582 11.3178401,21.986606 26.5799372,21.986606 C51.1026062,21.986606 84.1989996,39.2011209 104.948509,39.2011209 C118.495534,39.2011209 126.384048,31.7016558 126.384048,19.4300996 C126.384048,10.3968933 118.667451,4.60203698 115.580321,4.60203698 C114.552096,4.60203698 113.69415,5.1130128 113.69415,6.13577809 C113.69415,7.49946515 114.552096,7.6695192 115.409223,8.01044097 C115.752237,8.18049502 122.268693,10.5669474 122.268693,19.2592319 C122.268693,28.2924381 115.238125,34.0872945 107.177694,34.0872945 C97.7460244,34.0872945 91.0584702,26.4177752 91.0584702,17.8955448 C91.0584702,6.64675391 99.9760277,0 109.749893,0 C122.268693,0 129.642276,9.88510384 129.642276,19.6001536 C129.642276,34.2581622 119.181563,42.4386572 104.947691,42.4386572 C98.0890388,42.4386572 90.5443579,40.9049161 82.4839273,38.6901451 L82.4839273,140.272626 Z"
                      id="Monogram"
                    />
                  </g>
                </g>
              </g>
            </g>
          </svg>
        </div>
        
        {/* Text on the right */}
        <div className="flex-1 text-center md:text-right md:ml-4">
          <p className="text-sm dark:text-gray-400 text-gray-600 flex flex-col md:flex-row md:inline gap-0">
            <span>
              <a
                href="https://tollerud.no"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#ffff00] decoration-[3px] underline-offset-[4px] hover:opacity-80 transition-opacity"
                style={{
                  textDecorationThickness: '3px',
                  textUnderlineOffset: '4px',
                }}
              >
                {t.footer.tollerudProject}
              </a>
              .{' '}
            </span>
            <span className="md:ml-1">{t.footer.allRightsReserved}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

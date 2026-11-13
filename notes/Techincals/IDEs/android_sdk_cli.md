You can install and manage the Android SDK without Android Studio by downloading Google's standalone Command-Line Tools package and using sdkmanager (or the newer Android CLI) to pull only the components you need. [1, 2] 

* 
* Java Development Kit (JDK). Ensure a compatible JDK (typically JDK 17 or 21) is installed and that your JAVA_HOME environment variable is set before running SDK tools. [3, 4, 5] 
* 


   1. Download the archive. Go to the [Android Studio Downloads page](https://developer.android.com/studio), scroll down to the Command line tools only section, and download the ZIP file for your operating system (Windows, macOS, or Linux). [2, 4] 
   2. Create the exact directory layout. The SDK manager requires a specific nested folder structure to locate its root directory. Create a base folder for your SDK, extract the ZIP, and place its contents (bin, lib, NOTICE.txt, source.properties) inside a cmdline-tools/latest/ subfolder:
   * Windows: C:\Android\sdk\cmdline-tools\latest\
      * macOS / Linux: ~/Android/Sdk/cmdline-tools/latest/ [2, 3, 5, 6, 7, 8, 9] 
   
Set ANDROID_HOME to your base SDK directory and add the tool folders to your system PATH: [3, 9] 
Windows (PowerShell / Environment Variables):

* 
* Variable: ANDROID_HOME = C:\Android\sdk [3, 6] 
* Add to Path:
* %ANDROID_HOME%\cmdline-tools\latest\bin
   * %ANDROID_HOME%\platform-tools
* 

macOS / Linux (~/.zshrc or ~/.bashrc):

export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools

(Restart your terminal or run source ~/.zshrc / source ~/.bashrc to apply changes.)
Open a new terminal window and run the following commands to accept Google's SDK licenses and download the core packages: [2, 4] 

   1. Accept licenses:
   ```
   sdkmanager --licenses
   ```
   Type y to accept each prompt.
   2. Install core SDK components:
   ```
   sdkmanager "platform-tools" "platforms;android-35" "build-tools;35.0.0"
   ```
   (You can check all available API levels and build-tool versions anytime by running sdkmanager --list.) [2, 3, 10] 

If you aren't testing on a physical device via USB debugging, you can install the emulator and a system image from the terminal: [4, 8, 11] 

   1. Download the emulator and image:
   ```
   sdkmanager "emulator" "system-images;android-35;google_apis;x86_64"
   ```
   (On Apple Silicon Macs, replace x86_64 with arm64-v8a.)
   2. Create and launch a virtual device: [4] 
   ```
   avdmanager create avd -n test_device -k "system-images;android-35;google_apis;x86_64"
   ```
   ```
   $ANDROID_HOME/emulator/emulator -avd test_device
   ```
   
If you let me know:

* Your operating system (Windows, macOS, or Linux)
* Your target framework or use case (Flutter, React Native, Unity, native Gradle builds, or ADB only)

I can give you the exact terminal commands and required SDK package versions for your setup.

[1] [https://stackoverflow.com](https://stackoverflow.com/questions/37505709/how-do-i-download-the-android-sdk-without-downloading-android-studio)
[2] [https://developer.android.com](https://developer.android.com/tools/sdkmanager)
[3] [https://gist.github.com](https://gist.github.com/gugadev/1a4e18b6f2fcd82332e3bac59c10738c)
[4] [https://androidstartguide.in](https://androidstartguide.in/setup-android-sdk-without-android-studio/)
[5] [https://medium.com](https://medium.com/@krishnagopaljha/build-an-android-app-without-android-studio-because-we-like-our-ram-3b0252b7806e)
[6] [https://medium.com](https://medium.com/@raflizocky/install-android-sdk-for-flutter-without-android-studio-e4c08c54e19b)
[7] [https://www.youtube.com](https://www.youtube.com/watch?v=ARQPEw3vikw&t=1)
[8] [https://dev.to](https://dev.to/haramchoiaskui/set-up-android-sdk-command-line-tools-without-android-studio-3j8d)
[9] [https://gist.github.com](https://gist.github.com/madhums/dd335b8c9aefdc8bc42babe1f4cc5fa2)
[10] [https://www.youtube.com](https://www.youtube.com/watch?v=Q2hkxB3HN6M&t=323)
[11] [https://docs.unity3d.com](https://docs.unity3d.com/530/Documentation/Manual/android-sdksetup.html)

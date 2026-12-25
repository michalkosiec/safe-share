import {Navigate, Route, Routes} from "react-router-dom";
import LoginView from "./features/auth/views/LoginView.tsx";
import RegisterView from "./features/auth/views/RegisterView.tsx";
import VaultView from "./features/vault/views/VaultView.tsx";
import MyFilesView from "./features/vault/views/MyFilesView.tsx";
// import AuthLayout from "./layouts/AuthLayout.tsx"
import MainLayout from "./layouts/MainLayout.tsx";
import {useAuth} from "./features/auth/hooks/useAuth.ts";
import {Spinner} from "./components/Spinner.tsx";
export default function App() {
  const {isAuthenticated, isLoading} = useAuth();
  if (isLoading) {
    return <Spinner fullScreen={true}/>
  }

  return (
    <Routes>
        <Route element={<MainLayout />}>
            <Route path="/login" element={isAuthenticated ? <Navigate to="/vault" replace /> : <LoginView />} />
            <Route path="/register" element={isAuthenticated ? <Navigate to="/vault" replace /> : <RegisterView />} />
            <Route path="/vault" element={isAuthenticated ? <VaultView /> : <Navigate to="/login" replace/>}/>
            <Route path="/vault/files" element={isAuthenticated ? <MyFilesView /> : <Navigate to="/login" replace/>}/>
            <Route path="*" element={isAuthenticated ? <Navigate to="/vault" /> : <Navigate to="/login" replace/>} />
        </Route>
    </Routes>
  )
}
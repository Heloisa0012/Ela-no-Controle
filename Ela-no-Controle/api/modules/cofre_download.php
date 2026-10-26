<?php
/**
 * Ela no Controle - Cofre Download Module
 * GET /cofre/{id}/download - Download document (decrypted)
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class CofreDownloadHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
        
        $params = $_REQUEST['api_params'] ?? [];
        $id = (int)($params['id'] ?? 0);
        $userId = $this->getCurrentUserId();
        
        if (!$id) {
            Response::validationError(['id' => 'ID invÃ¡lido']);
        }
        
        if (!$this->checkOwnership('cofre_documentos', $id, $userId)) {
            Response::notFound('Documento nÃ£o encontrado');
        }
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM cofre_documentos WHERE id = ? AND deleted_at IS NULL"
            );
            $stmt->execute([$id]);
            $documento = $stmt->fetch();
            
            if (!$documento) {
                Response::notFound('Documento nÃ£o encontrado');
            }
            
            // Decrypt content
            $encryptionKey = Security::deriveKey('ELA_NO_CONTROLE_DOC_KEY_2026_' . $userId);
            $key = Security::extractKey($encryptionKey);
            
            try {
                $conteudoBase64 = Security::decrypt($documento['conteudo_base64'], $key);
            } catch (Throwable $e) {
                error_log("Decryption failed for document $id: " . $e->getMessage());
                Response::error('Erro ao descriptografar documento', Constants::ERROR_CODES['ENCRYPTION_ERROR']);
            }
            
            // Verify integrity
            $decoded = base64_decode($conteudoBase64, true);
            if ($decoded === false || !Security::verifyIntegrity($decoded, $documento['hash_integridade'])) {
                Response::error('Falha na verificaÃ§Ã£o de integridade do arquivo', Constants::ERROR_CODES['ENCRYPTION_ERROR']);
            }
            
            // Log download
            $this->logActivity($userId, 'download_documento', 'cofre', "Download: {$documento['nome_arquivo']}", [
                'id' => $id,
                'tipo' => $documento['tipo_documento'],
            ]);
            
            // Return file
            header('Content-Type: ' . $documento['mime_type']);
            header('Content-Disposition: attachment; filename="' . $documento['nome_arquivo'] . '"');
            header('Content-Length: ' . strlen($decoded));
            header('Cache-Control: private, max-age=0, must-revalidate');
            header('Pragma: no-cache');
            
            echo $decoded;
            exit;
            
        } catch (Throwable $e) {
            error_log("Cofre download error: " . $e->getMessage());
            Response::error('Erro ao baixar documento', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new CofreDownloadHandler();
$handler->handle();

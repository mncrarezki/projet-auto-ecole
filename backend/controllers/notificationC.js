const notificationModel = require("../models/notificationM");


const getDestinataires=async (req,res)=>{
    try {
        const{destinataire}=req.body;

        if (destinataire ==="eleves"){
        const eleves=await eleveModel.getEleves();

        if (eleves.length === 0){
            return res.status(404).json({message:"Aucun élève trouvé"});
        }

        res.status(200).json(eleves); 
        }
        else if(destinataire==="moniteurs"){
            const moniteurs=await moniteurModel.getMoniteurs();
            if (moniteurs.length === 0){
            return res.status(404).json({message:"Aucun élève trouvé"});
        }
        } 
        else if (destinataire==="Tous"){
            const les_deux=await notificationModel.getLesDeuxListes();
            if (les_deux.length === 0){
            return res.status(404).json({message:"Aucun élève trouvé"});
            }
        } 
    } catch (error) {
         res.status(500).json({message:"Erreur serveur"});
    }

}
const saveNotificationAdminEleve=async(req,res)=>
{
    const{le_message,date_envoi,id_admin,id_eleve}=req.body;
    if(!id_admin||!id_eleve)
    {
        res.status(400).json({message:"Informations incompletes"})
    }
    else{
        await notificationModel.saveNotificationAdminEleve(le_message,date_envoi,id_admin,id_eleve)
    res.status(201).json({message:"Notification enregistrer"})
    }
    
}  
const saveNotificationAdminMoniteur=async(req,res)=>
{
    const{le_message,date_envoi,id_admin,id_moniteur}=req.body;
    if(!id_admin||!id_moniteur)
    {
        res.status(400).json({message:"Informations incompletes"})
    }
    else{
        await notificationModel.saveNotificationAdminMoniteur(le_message,date_envoi,id_admin,id_moniteur)
    res.status(201).json({message:"Notification enregistrer"})
    }
}
const saveNotificationAdminMoniteurEleve=async(req,res)=>
{
    const{le_message,date_envoi,id_admin,id_eleve,id_moniteur}=req.body;
    if(!id_admin||!id_eleve||id_moniteur)
    {
        res.status(400).json({message:"Informations incompletes"})
    }
    else{
        await notificationModel.saveNotificationAdminMoniteurEleve(le_message,date_envoi,id_admin,id_moniteur,id_eleve)
    res.status(201).json({message:"Notification enregistrer"})
    }
}
const saveNotificationMoniteurEleve=async(req,res)=>
{
    const{le_message,date_envoi,id_moniteur,id_eleve}=req.body;
    if(!id_moniteur||!id_eleve)
    {
        res.status(400).json({message:"Informations incompletes"})
    }
    else{
        await notificationModel.saveNotificationMoniteurEleve(le_message,date_envoi,id_moniteur,id_eleve)
    res.status(201).json({message:"Notification enregistrer"})
    }
}

module.exports={getDestinataires,saveNotificationAdminEleve,saveNotificationAdminMoniteur,saveNotificationAdminMoniteurEleve,saveNotificationMoniteurEleve};